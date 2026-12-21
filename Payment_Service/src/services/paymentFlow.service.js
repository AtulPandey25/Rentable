import { prisma } from "../db/prisma.js";
import { razorpay } from "./razorpay.js";
import { confirmBooking } from "./booking.client.js";
import { isUniqueViolation } from "../utils/validators.js";

export const CUSTOMER_REFUND_PERCENT = 90;

// Integer maths in paise: 90% of 123455 = 111109 (rounded down)
export const refundAmountFor = (payment, reason) =>
    reason === "CUSTOMER_CANCEL"
        ? Math.floor((payment.amount * CUSTOMER_REFUND_PERCENT) / 100)
        : payment.amount;

// Refund step 1: the DB row = a record that money is owed. One refund per payment (@unique).
export const createRefund = async (payment, { reason, requestedBy = null }) => {
    try {
        return await prisma.refund.create({
            data: { paymentId: payment.id, amount: refundAmountFor(payment, reason), reason, requestedBy },
        });
    } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        return prisma.refund.findUnique({ where: { paymentId: payment.id } });
    }
};

// Refund step 2: send it to Razorpay. Does nothing if it was already sent.
export const sendRefund = async (refund) => {
    if (refund.razorpayRefundId) return refund;
    const payment = await prisma.payment.findUnique({ where: { id: refund.paymentId } });

    const rzpRefund = await razorpay.payments.refund(payment.razorpayPaymentId, {
        amount: refund.amount,
        notes: { bookingId: payment.bookingId, reason: refund.reason },
    });

    const [updated] = await prisma.$transaction([
        prisma.refund.update({ where: { id: refund.id }, data: { razorpayRefundId: rzpRefund.id } }),
        prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: refund.amount === payment.amount ? "REFUNDED" : "PARTIALLY_REFUNDED",
                refundedAmount: refund.amount,
            },
        }),
    ]);
    return updated;
};

export const refundPayment = async (payment, options) => sendRefund(await createRefund(payment, options));

// Money is in: confirm the booking, or refund 100% if Booking says no.
// `payment` must include its refund: prisma.payment.findUnique({ ..., include: { refund: true } })
export const finishCapturedPayment = async (payment) => {
    if (payment.bookingConfirmedAt) return "CONFIRMED";
    if (payment.refund) {                         // a refund was already decided: finish it, never confirm
        await sendRefund(payment.refund);
        return "REFUNDED";
    }
    if (payment.status !== "CAPTURED") return payment.status;

    const result = await confirmBooking(payment.bookingId, { paymentId: payment.id, amount: payment.amount });
    if (result.confirmed) {
        await prisma.payment.updateMany({
            where: { id: payment.id, bookingConfirmedAt: null },
            data: { bookingConfirmedAt: new Date() },
        });
        return "CONFIRMED";
    }

    console.warn(`Booking ${payment.bookingId} not confirmed (${result.code}), refunding`);
    await refundPayment(payment, { reason: "LATE_PAYMENT" });
    return "REFUNDED";
};

// payment.captured (from the webhook or the reconcile job)
export const handlePaymentCaptured = async (entity) => {
    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: entity.order_id } });
    if (!payment) {
        console.warn(`No payment for order ${entity.order_id}`);
        return "IGNORED";
    }

    await prisma.payment.updateMany({
        where: { id: payment.id, status: "CREATED" },
        data: { status: "CAPTURED", razorpayPaymentId: entity.id, method: entity.method ?? null, capturedAt: new Date() },
    });

    const fresh = await prisma.payment.findUnique({ where: { id: payment.id }, include: { refund: true } });
    if (entity.amount !== fresh.amount) {
        console.error(`Amount mismatch on payment ${fresh.id}`);
        return "MISMATCH";
    }
    return finishCapturedPayment(fresh);
};

// refund.processed / refund.failed webhooks
export const markRefund = async (entity, status) => {
    const refund = await prisma.refund.findFirst({ where: { payment: { razorpayPaymentId: entity.payment_id } } });
    if (!refund) return;
    await prisma.refund.update({
        where: { id: refund.id },
        data: { status, razorpayRefundId: entity.id, processedAt: status === "PROCESSED" ? new Date() : null },
    });
};
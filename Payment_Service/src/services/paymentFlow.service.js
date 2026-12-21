import { prisma } from "../db/prisma.js";
import { razorpay } from "./razorpay.js";
import { confirmBooking } from "./booking.client.js";
import { isUniqueViolation } from "../utils/validators.js";



export const handlePaymentCaptured = async (entity) => {
    const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: entity.order_id } });
    if (!payment) {
        console.warn(`Webhook: no payment for order ${entity.order_id}`);
        return "IGNORED";
    }

    await prisma.payment.updateMany({
        where: { id: payment.id, status: "CREATED" },
        data: {
            status: "CAPTURED",
            razorpayPaymentId: entity.id,
            method: entity.method ?? null,
            capturedAt: new Date(),
        },
    });

    const fresh = await prisma.payment.findUnique({ where: { id: payment.id } });
    if (fresh.bookingConfirmedAt) return "CONFIRMED";
    if (fresh.status === "REFUNDED") return "REFUNDED";
    if (entity.amount !== fresh.amount) {
        console.error(`Webhook: amount mismatch on payment ${fresh.id}`);
        return "MISMATCH";
    }

    const result = await confirmBooking(fresh.bookingId, { paymentId: fresh.id, amount: fresh.amount });
    if (result.confirmed) {
        await prisma.payment.updateMany({
            where: { id: fresh.id, bookingConfirmedAt: null },
            data: { bookingConfirmedAt: new Date() },
        });
        return "CONFIRMED";
    }

    console.warn(`Webhook: booking ${fresh.bookingId} not confirmed (${result.code}), refunding`);
    await refundInFull(fresh, "LATE_PAYMENT");
    return "REFUNDED";
};

export const refundInFull = async (payment, reason) => {
    let refund;
    try {
        refund = await prisma.refund.create({
            data: { paymentId: payment.id, amount: payment.amount, reason },
        });
    } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        refund = await prisma.refund.findUnique({ where: { paymentId: payment.id } });
    }
    if (refund.razorpayRefundId) return refund;

    const rzpRefund = await razorpay.payments.refund(payment.razorpayPaymentId, {
        amount: refund.amount,
        notes: { bookingId: payment.bookingId, reason },
    });

    await prisma.$transaction([
        prisma.refund.update({ where: { id: refund.id }, data: { razorpayRefundId: rzpRefund.id } }),
        prisma.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED", refundedAmount: refund.amount } }),
    ]);
    return refund;
};




export const markRefund = async (entity, status) => {
    const refund = await prisma.refund.findFirst({
        where: { payment: { razorpayPaymentId: entity.payment_id } },
    });
    if (!refund) return;
    await prisma.refund.update({
        where: { id: refund.id },
        data: {
            status,
            razorpayRefundId: entity.id,
            processedAt: status === "PROCESSED" ? new Date() : null,
        },
    });
};
import { razorpay } from "../services/razorpay.js";
import { prisma } from "../db/prisma.js";
import { isValidUuid,isUniqueViolation } from "../utils/validators.js";
import { getBookingForPayment, extendHold, BookingUnavailableError } from "../services/booking.client.js";


const MIN_HOLD_MS = 3 * 60 * 1000; 

export const createOrder=async(req,res)=>{
    try{
        const {bookingId}=req.body ?? {};
        const customerId=req.user;
        if(!isValidUuid(bookingId)) return res.status(400).json({ msg: "Please provide a valid bookingId" });

        const booking = await getBookingForPayment(bookingId);
        if (!booking || booking.customerId !== customerId) {
            return res.status(404).json({ msg: "Booking not found" });
        }
        if (booking.paymentId) return res.status(409).json({ msg: "This booking is already paid" });
        if (booking.status !== "PENDING_PAYMENT") {
            return res.status(409).json({ msg: "This booking can no longer be paid. Please book again." });
        }
        const hold =await extendHold(bookingId);
        if(!hold.ok) return res.status(409).json({ msg: "This booking can no longer be paid. Please book again." });

        const remainingMs=hold.holdExpiresAt.getTime()-Date.now();
        if(remainingMs<MIN_HOLD_MS) return res.status(409).json({msg:"Your reservation is about to expire Please book again"});

        let payment = await prisma.payment.findUnique({
            where:{bookingId}
        })
        if(payment && payment.status!== "CREATED") return res.status(409).json({msg: "Payment for this booking is already being processed"})
        if(!payment){
            const order=await razorpay.orders.create({
                amount:booking.totalAmount,
                currency:"INR",
                receipt:bookingId,
                notes:{bookingId}
            });
            try {
                payment = await prisma.payment.create({
                    data: { bookingId, customerId, amount: booking.totalAmount, razorpayOrderId: order.id },
                });
            } catch (error) {
                if (!isUniqueViolation(error)) throw error;
                payment = await prisma.payment.findUnique({ where: { bookingId } });
            }
        }
        return res.status(200).json({
            msg: "Order ready",
            order: {
                keyId: process.env.RAZORPAY_KEY_ID,
                orderId: payment.razorpayOrderId,
                amount: payment.amount,
                currency: payment.currency,
                bookingId,
                holdExpiresAt: hold.holdExpiresAt,
                checkoutTimeoutSeconds: Math.floor(remainingMs / 1000),
            },
        });
    }catch(error){
        if (error instanceof BookingUnavailableError) {
            console.error("Create order: Booking unavailable:", error.message);
            return res.status(503).json({ msg: "Service temporarily unavailable, please try again" });
        }
        if (error?.statusCode && error?.error) {
            console.error("Create order: Razorpay error:", error.statusCode, error.error?.description);
            return res.status(502).json({ msg: "Payment provider unavailable, please try again" });
        }
        console.error("Create Order Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
}

export const getPaymentStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        if (!isValidUuid(bookingId)) return res.status(400).json({ msg: "Invalid booking id" });

        const p = await prisma.payment.findUnique({ where: { bookingId }, include: { refund: true } });
        if (!p || p.customerId !== req.user) return res.status(404).json({ msg: "Payment not found" });

        return res.status(200).json({
            payment: {
                bookingId,
                status: p.status,
                amount: p.amount,
                currency: p.currency,
                method: p.method,
                paidAt: p.capturedAt,
                bookingConfirmed: Boolean(p.bookingConfirmedAt),
                refund: p.refund
                    ? { amount: p.refund.amount, reason: p.refund.reason, status: p.refund.status, processedAt: p.refund.processedAt }
                    : null,
            },
        });
    } catch (error) {
        console.error("Get Payment Status Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};
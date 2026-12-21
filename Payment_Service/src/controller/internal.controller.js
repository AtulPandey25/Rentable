import { prisma } from "../db/prisma.js";
import { isValidUuid } from "../utils/validators.js";
import { createRefund, sendRefund } from "../services/paymentFlow.service.js";

const CANCEL_REASONS = ["CUSTOMER_CANCEL", "AGENCY_CANCEL"];

// POST /internal/payments/refunds  { bookingId, reason, requestedBy }   (called by Booking only)
export const requestRefund = async (req, res) => {
    try {
        const { bookingId, reason, requestedBy } = req.body ?? {};
        if (!isValidUuid(bookingId) || !CANCEL_REASONS.includes(reason) ||
            (requestedBy != null && !isValidUuid(requestedBy))) {
            return res.status(400).json({ code: "BAD_REQUEST", msg: "bookingId and a valid reason are required" });
        }

        const payment = await prisma.payment.findUnique({ where: { bookingId } });
        if (!payment || !payment.razorpayPaymentId) {
            return res.status(404).json({ code: "NO_PAYMENT", msg: "No captured payment for this booking" });
        }

        const refund = await createRefund(payment, { reason, requestedBy });
        try {
            const sent = await sendRefund(refund);
            return res.status(200).json({ accepted: true, refund: { id: sent.id, amount: sent.amount, status: sent.status } });
        } catch (error) {
            // The row exists, so the refund is owed and the reconcile job will send it
            console.error(`Refund ${refund.id}: Razorpay call failed, will retry:`, error?.error?.description ?? error.message);
            return res.status(202).json({ accepted: true, refund: { id: refund.id, amount: refund.amount, status: "PENDING" } });
        }
    } catch (error) {
        console.error("Internal Refund Error :", error);
        return res.status(500).json({ code: "INTERNAL", msg: "Internal Server Error" });
    }
};
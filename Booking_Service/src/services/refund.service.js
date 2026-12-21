import { prisma } from "../db/prisma.js";
import { requestRefund } from "./payment.client.js";

export const refundReasonFor = (booking) =>
    booking.cancelledBy === booking.customerId ? "CUSTOMER_CANCEL" : "AGENCY_CANCEL";

export const requestRefundSafely = async (booking) => {
    try {
        const refund = await requestRefund({
            bookingId: booking.id,
            reason: refundReasonFor(booking),
            requestedBy: booking.cancelledBy,
        });
        await prisma.booking.updateMany({
            where: { id: booking.id, refundRequestedAt: null },
            data: { refundRequestedAt: new Date() },
        });
        return refund;
    } catch (error) {
        console.error(`Refund request for booking ${booking.id} failed, will retry:`, error.message);
        return null;
    }
};
import { prisma } from "../db/prisma.js";
import { isValidUuid, isExclusionViolation } from "../utils/validators.js";

const EXTENSION_MINUTES = 10;

const shownStatus = (b, now) =>
    b.status === "PENDING_PAYMENT" && b.holdExpiresAt <= now ? "EXPIRED" : b.status;


export const getBookingForPayment = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ code: "BAD_REQUEST", msg: "Invalid booking id" });

        const b = await prisma.booking.findUnique({
            where: { id },
            select: {
                id: true, customerId: true, status: true, totalAmount: true,
                holdExpiresAt: true, holdExtendedAt: true, startAt: true, paymentId: true,
            },
        });
        if (!b) return res.status(404).json({ code: "NOT_FOUND", msg: "Booking not found" });

        return res.status(200).json({ booking: { ...b, status: shownStatus(b, new Date()) } });
    } catch (error) {
        console.error("Internal Get Booking Error :", error);
        return res.status(500).json({ code: "INTERNAL", msg: "Internal Server Error" });
    }
};


export const extendHold = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ code: "BAD_REQUEST", msg: "Invalid booking id" });

        const now = new Date();
        const extendTo = new Date(now.getTime() + EXTENSION_MINUTES * 60 * 1000);

        const rows = await prisma.$queryRaw`
            UPDATE "Booking"
            SET "holdExpiresAt"  = GREATEST("holdExpiresAt", ${extendTo}),
                "holdExtendedAt" = ${now},
                "updatedAt"      = ${now}
            WHERE "id" = ${id}::uuid
              AND "status" = 'PENDING_PAYMENT'
              AND "holdExpiresAt" > ${now}
              AND "holdExtendedAt" IS NULL
            RETURNING "holdExpiresAt"`;

        if (rows.length === 1) {
            return res.status(200).json({ extended: true, holdExpiresAt: rows[0].holdExpiresAt });
        }

        const b = await prisma.booking.findUnique({ where: { id }, select: { status: true, holdExpiresAt: true } });
        if (!b) return res.status(404).json({ code: "NOT_FOUND", msg: "Booking not found" });
        if (b.status === "PENDING_PAYMENT" && b.holdExpiresAt > now) {
            return res.status(200).json({ extended: false, holdExpiresAt: b.holdExpiresAt }); 
        }
        return res.status(409).json({ code: "NOT_PAYABLE", msg: "Booking can no longer be paid" });
    } catch (error) {
        console.error("Internal Extend Hold Error :", error);
        return res.status(500).json({ code: "INTERNAL", msg: "Internal Server Error" });
    }
};


export const confirmPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentId, amount } = req.body ?? {};
        if (!isValidUuid(id) || !isValidUuid(paymentId) || !Number.isInteger(amount) || amount <= 0) {
            return res.status(400).json({ code: "BAD_REQUEST", msg: "id, paymentId and a positive integer amount are required" });
        }
        const now = new Date();

        // 1. Normal path: still unpaid, hold not expired, amount matches
        const normal = await prisma.booking.updateMany({
            where: { id, status: "PENDING_PAYMENT", holdExpiresAt: { gt: now }, totalAmount: amount, paymentId: null },
            data: { status: "BOOKED", bookedAt: now, paymentId },
        });
        if (normal.count === 1) return res.status(200).json({ confirmed: true, rescued: false });

        // 2. Rescue: the hold ran out, but the booking hasn't started and the slot may still be free
        try {
            const rescued = await prisma.booking.updateMany({
                where: {
                    id,
                    status: { in: ["PENDING_PAYMENT", "EXPIRED"] },
                    startAt: { gt: now },
                    totalAmount: amount,
                    paymentId: null,
                },
                data: { status: "BOOKED", bookedAt: now, paymentId },
            });
            if (rescued.count === 1) return res.status(200).json({ confirmed: true, rescued: true });
        } catch (error) {
            if (isExclusionViolation(error)) {
                return res.status(409).json({ code: "SLOT_TAKEN", msg: "Someone else booked this vehicle after the hold expired" });
            }
            throw error;
        }

        // 3. Nothing changed: read only to choose the answer
        const b = await prisma.booking.findUnique({ where: { id }, select: { paymentId: true, totalAmount: true } });
        if (!b) return res.status(404).json({ code: "NOT_FOUND", msg: "Booking not found" });
        if (b.paymentId === paymentId) return res.status(200).json({ confirmed: true, alreadyConfirmed: true });
        if (b.totalAmount !== amount) {
            console.error(`Confirm: amount mismatch for booking ${id}`);
            return res.status(409).json({ code: "AMOUNT_MISMATCH", msg: "Amount does not match the booking" });
        }
        return res.status(409).json({ code: "NOT_PAYABLE", msg: "Booking can no longer be confirmed" });
    } catch (error) {
        console.error("Internal Confirm Error :", error);
        return res.status(500).json({ code: "INTERNAL", msg: "Internal Server Error" });
    }
};
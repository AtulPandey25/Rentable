import { prisma } from "../db/prisma.js";
import { isValidUuid } from "../utils/validators.js";
import { BLOCKING_STATUSES } from "./booking.controller.js";
import { requestRefundSafely } from "../services/refund.service.js";

const ALL_STATUSES = [...BLOCKING_STATUSES, "RETURNED", "CANCELLED", "EXPIRED"];
const PAID_STATUSES = ["BOOKED", "OUT_FOR_DELIVERY", "DELIVERED", "RETURN_REQUESTED", "OUT_FOR_COLLECTION", "RETURNED"];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_CANCEL_REASON = 300;


const isHoldExpired = (booking, now) =>
    booking.status === "PENDING_PAYMENT" && booking.holdExpiresAt <= now;

const shownStatus = (booking, now) => (isHoldExpired(booking, now) ? "EXPIRED" : booking.status);

const statusFilter = (status, now) => {
    if (status === "EXPIRED") {
        return { OR: [{ status: "EXPIRED" }, { status: "PENDING_PAYMENT", holdExpiresAt: { lte: now } }] };
    }
    if (status === "PENDING_PAYMENT") return { status, holdExpiresAt: { gt: now } };
    return { status };
};

const parsePageParam = (value, fallback, max) => {
    if (value === undefined) return fallback;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || (max && n > max)) return null;
    return n;
};

// GET /bookings/me — the customer's own bookings, newest first
export const myBookings = async (req, res) => {
    try {
        const { status } = req.query;
        if (status !== undefined && !ALL_STATUSES.includes(status)) {
            return res.status(400).json({ msg: `status must be one of ${ALL_STATUSES.join(", ")}` });
        }
        const page = parsePageParam(req.query.page, 1);
        const limit = parsePageParam(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT);
        if (!page || !limit) return res.status(400).json({ msg: `page must be ≥ 1 and limit 1–${MAX_LIMIT}` });

        const now = new Date();
        const where = { customerId: req.user, ...(status ? statusFilter(status, now) : {}) };

        const [rows, total] = await Promise.all([
            prisma.booking.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true, status: true, holdExpiresAt: true,
                    vehicleId: true, vehicleType: true, vehicleBrand: true, vehicleModel: true,
                    agencyName: true, fulfilment: true,
                    startAt: true, endAt: true, totalAmount: true, createdAt: true,
                },
            }),
            prisma.booking.count({ where }),
        ]);

        const bookings = rows.map((b) => {
            const shown = shownStatus(b, now);
            return { ...b, status: shown, holdExpiresAt: shown === "PENDING_PAYMENT" ? b.holdExpiresAt : null };
        });
        return res.status(200).json({
            msg: "Bookings fetched successfully",
            bookings, page, limit, total, totalPages: Math.ceil(total / limit),
        });
    } catch (error) {
        console.error("My Bookings Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

// GET /bookings/:id — one booking, only if it belongs to this customer (404 otherwise, never 403)
export const getMyBooking = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ msg: "Invalid booking id" });

        const b = await prisma.booking.findFirst({ where: { id, customerId: req.user } });
        if (!b) return res.status(404).json({ msg: "Booking not found" });

        const status = shownStatus(b, new Date());
        return res.status(200).json({
            msg: "Booking fetched successfully",
            booking: {
                id: b.id,
                status,
                vehicle: {
                    id: b.vehicleId, type: b.vehicleType, brand: b.vehicleBrand, model: b.vehicleModel,
                    registrationNumber: PAID_STATUSES.includes(status) ? b.vehicleRegistration : null,
                },
                agency: { id: b.agencyId, name: b.agencyName },
                fulfilment: b.fulfilment,
                startAt: b.startAt,
                endAt: b.endAt,
                billedHours: b.billedHours,
                priceBreakdown: b.priceBreakdown,
                subtotal: b.subtotal,
                deliveryFee: b.deliveryFee,
                totalAmount: b.totalAmount,
                delivery: b.fulfilment === "DELIVERY"
                    ? { address: b.deliveryAddress, latitude: b.deliveryLatitude, longitude: b.deliveryLongitude, note: b.deliveryNote }
                    : null,
                contactPhone: b.contactPhone,
                holdExpiresAt: status === "PENDING_PAYMENT" ? b.holdExpiresAt : null,
                timeline: {
                    createdAt: b.createdAt, bookedAt: b.bookedAt, outForDeliveryAt: b.outForDeliveryAt,
                    deliveredAt: b.deliveredAt, returnRequestedAt: b.returnRequestedAt,
                    outForCollectionAt: b.outForCollectionAt, returnedAt: b.returnedAt, cancelledAt: b.cancelledAt,
                },
                cancelReason: b.cancelReason,
                // true when the agency cancelled (customer gets a full refund once Payment exists)
                cancelledByAgency: b.status === "CANCELLED" && b.cancelledBy !== b.customerId,
            },
        });
    } catch (error) {
        console.error("Get My Booking Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const cancelMyBooking = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ msg: "Invalid booking id" });

        const { reason } = req.body ?? {};
        if (reason !== undefined && reason !== null &&
            (typeof reason !== "string" || reason.trim().length > MAX_CANCEL_REASON)) {
            return res.status(400).json({ msg: `reason must be text (max ${MAX_CANCEL_REASON} characters)` });
        }

        const now = new Date();
        const { count } = await prisma.booking.updateMany({
            where: { id, customerId: req.user, status: "PENDING_PAYMENT", holdExpiresAt: { gt: now } },
            data: {
                status: "CANCELLED",
                cancelledAt: now,
                cancelledBy: req.user,
                cancelReason: reason?.trim() || null,
            }
        });
        if (count === 1) return res.status(200).json({ msg: "Booking cancelled", booking: { id, status: "CANCELLED" } });
         const paid = await prisma.booking.updateMany({
            where: { id, customerId: req.user, status: "BOOKED" },
            data: {
                status: "CANCELLED",
                cancelledAt: now,
                cancelledBy: req.user,
                cancelReason: reason?.trim() || null,
            },
        });
        if (paid.count === 1) {
        const refund = await requestRefundSafely({ id, customerId: req.user, cancelledBy: req.user });
            return res.status(200).json({
                msg: "Booking cancelled. 90% of the amount will be refunded to your original payment method.",
                booking: { id, status: "CANCELLED" },
                refund: refund ? { amount: refund.amount, status: refund.status } : null,
            });
        }

        const b = await prisma.booking.findFirst({
            where: { id, customerId: req.user },
            select: { status: true, holdExpiresAt: true },
        });
        if (!b) return res.status(404).json({ msg: "Booking not found" });
        if (b.status === "EXPIRED" || isHoldExpired(b, now)) return res.status(409).json({ msg: "This booking has already expired" });
        if (b.status === "CANCELLED") return res.status(409).json({ msg: "This booking is already cancelled" });
        if (PAID_STATUSES.includes(b.status)) return res.status(409).json({ msg: "This booking can no longer be cancelled: the vehicle is already on its way or with you" });
        return res.status(409).json({ msg: `A ${b.status} booking can't be cancelled` });
    } catch (error) {
        console.error("Cancel Booking Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

// PATCH /bookings/:id/return — customer says "come and take the vehicle back" (DELIVERED → RETURN_REQUESTED).
// Early return still pays the full booked period.
export const requestReturn = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ msg: "Invalid booking id" });

        const now = new Date();
        const { count } = await prisma.booking.updateMany({
            where: { id, customerId: req.user, status: "DELIVERED" },
            data: { status: "RETURN_REQUESTED", returnRequestedAt: now },
        });
        if (count === 1) {
            return res.status(200).json({ msg: "Return requested. The agency will collect the vehicle.", booking: { id, status: "RETURN_REQUESTED" } });
        }

        const b = await prisma.booking.findFirst({ where: { id, customerId: req.user }, select: { status: true } });
        if (!b) return res.status(404).json({ msg: "Booking not found" });
        if (b.status === "RETURN_REQUESTED") return res.status(409).json({ msg: "Return already requested" });
        return res.status(409).json({ msg: `A return can only be requested once the vehicle is delivered (booking is ${b.status})` });
    } catch (error) {
        console.error("Request Return Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

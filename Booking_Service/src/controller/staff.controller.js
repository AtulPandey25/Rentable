import { prisma } from "../db/prisma.js";
import { isValidUuid } from "../utils/validators.js";
import { requestRefundSafely } from "../services/refund.service.js";

// Every query here is scoped by agencyId: req.agencyId (set by requireAgentAgency),
// so staff only ever see and change their own agency's bookings.

// Bookings the vehicle is still out for: staff may see the customer's address and phone only in these.
const ACTIVE_STATUSES = ["BOOKED", "OUT_FOR_DELIVERY", "DELIVERED", "RETURN_REQUESTED", "OUT_FOR_COLLECTION"];
const LIST_STATUSES = [...ACTIVE_STATUSES, "RETURNED", "CANCELLED"];
const FULFILMENTS = ["PICKUP", "DELIVERY"];
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const MAX_REASON = 300;

// Staff never see unpaid holds or expired ones. A CANCELLED booking is shown only if it had been
// paid (bookedAt set); a customer cancelling an unpaid hold is none of the agency's business.
const visibleTo = (status) => {
    if (status === "CANCELLED") return { status, bookedAt: { not: null } };
    if (status) return { status };
    return { OR: [{ status: { in: [...ACTIVE_STATUSES, "RETURNED"] } }, { status: "CANCELLED", bookedAt: { not: null } }] };
};

// Overdue is computed, never stored: the customer still has the vehicle after the period ended.
const isOverdue = (b, now) => b.status === "DELIVERED" && b.endAt < now;

const parsePageParam = (value, fallback, max) => {
    if (value === undefined) return fallback;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || (max && n > max)) return null;
    return n;
};

const parseDateParam = (value) => {
    if (value === undefined) return undefined;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

// Customer contact details only while the booking is active.
const contactFor = (b) => {
    if (!ACTIVE_STATUSES.includes(b.status)) return { contactPhone: null, delivery: null };
    return {
        contactPhone: b.contactPhone,
        delivery: b.fulfilment === "DELIVERY"
            ? { address: b.deliveryAddress, latitude: b.deliveryLatitude, longitude: b.deliveryLongitude, note: b.deliveryNote }
            : null,
    };
};

// GET /agency/bookings — this agency's paid bookings, next job first
export const listAgencyBookings = async (req, res) => {
    try {
        const { status, fulfilment, overdue } = req.query;
        if (status !== undefined && !LIST_STATUSES.includes(status)) {
            return res.status(400).json({ msg: `status must be one of ${LIST_STATUSES.join(", ")}` });
        }
        if (fulfilment !== undefined && !FULFILMENTS.includes(fulfilment)) {
            return res.status(400).json({ msg: "fulfilment must be PICKUP or DELIVERY" });
        }
        if (overdue !== undefined && overdue !== "true" && overdue !== "false") {
            return res.status(400).json({ msg: "overdue must be true or false" });
        }
        if (overdue === "true" && status !== undefined && status !== "DELIVERED") {
            return res.status(400).json({ msg: "overdue=true only applies to DELIVERED bookings" });
        }
        const from = parseDateParam(req.query.from);
        const to = parseDateParam(req.query.to);
        if (from === null || to === null) return res.status(400).json({ msg: "from and to must be valid dates" });
        const page = parsePageParam(req.query.page, 1);
        const limit = parsePageParam(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT);
        if (!page || !limit) return res.status(400).json({ msg: `page must be ≥ 1 and limit 1–${MAX_LIMIT}` });

        const now = new Date();
        const where = {
            agencyId: req.agencyId,
            ...(overdue === "true" ? { status: "DELIVERED", endAt: { lt: now } } : visibleTo(status)),
            ...(fulfilment ? { fulfilment } : {}),
            ...(from || to ? { startAt: { ...(from ? { gte: from } : {}), ...(to ? { lt: to } : {}) } } : {}),
        };

        const [rows, total] = await Promise.all([
            prisma.booking.findMany({
                where,
                orderBy: { startAt: "asc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.booking.count({ where }),
        ]);

        const bookings = rows.map((b) => ({
            id: b.id,
            status: b.status,
            overdue: isOverdue(b, now),
            fulfilment: b.fulfilment,
            vehicle: { id: b.vehicleId, type: b.vehicleType, brand: b.vehicleBrand, model: b.vehicleModel, registrationNumber: b.vehicleRegistration },
            startAt: b.startAt,
            endAt: b.endAt,
            totalAmount: b.totalAmount,
            deliveryAgentId: b.deliveryAgentId,
            collectionAgentId: b.collectionAgentId,
            ...contactFor(b),
        }));
        return res.status(200).json({
            msg: "Agency bookings fetched successfully",
            bookings, page, limit, total, totalPages: Math.ceil(total / limit),
        });
    } catch (error) {
        console.error("List Agency Bookings Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

// GET /agency/bookings/:id — full detail of one of this agency's bookings
export const getAgencyBooking = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ msg: "Invalid booking id" });

        const b = await prisma.booking.findFirst({ where: { id, agencyId: req.agencyId, ...visibleTo() } });
        if (!b) return res.status(404).json({ msg: "Booking not found" });

        return res.status(200).json({
            msg: "Booking fetched successfully",
            booking: {
                id: b.id,
                status: b.status,
                overdue: isOverdue(b, new Date()),
                fulfilment: b.fulfilment,
                vehicle: { id: b.vehicleId, type: b.vehicleType, brand: b.vehicleBrand, model: b.vehicleModel, registrationNumber: b.vehicleRegistration },
                startAt: b.startAt,
                endAt: b.endAt,
                billedHours: b.billedHours,
                priceBreakdown: b.priceBreakdown,
                subtotal: b.subtotal,
                deliveryFee: b.deliveryFee,
                totalAmount: b.totalAmount,
                ...contactFor(b),
                deliveryAgentId: b.deliveryAgentId,
                collectionAgentId: b.collectionAgentId,
                timeline: {
                    bookedAt: b.bookedAt,
                    outForDeliveryAt: b.outForDeliveryAt,
                    deliveredAt: b.deliveredAt, deliveredBy: b.deliveredBy,
                    returnRequestedAt: b.returnRequestedAt,
                    outForCollectionAt: b.outForCollectionAt,
                    returnedAt: b.returnedAt, returnedBy: b.returnedBy,
                    cancelledAt: b.cancelledAt, cancelledBy: b.cancelledBy,
                },
                cancelReason: b.cancelReason,
                cancelledByAgency: b.status === "CANCELLED" && b.cancelledBy !== b.customerId,
            },
        });
    } catch (error) {
        console.error("Get Agency Booking Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

// ===== Status buttons: one table drives them all =====
// allowed(now): the states (per fulfilment) this action may start from.
// data(staffId, now, reason): the fields it writes besides status.
const TRANSITIONS = {
    "out-for-delivery": {
        label: "mark out for delivery",
        to: "OUT_FOR_DELIVERY",
        allowed: () => [{ fulfilment: "DELIVERY", status: "BOOKED" }],
        data: (staffId, now) => ({ outForDeliveryAt: now, deliveryAgentId: staffId }),
        hint: "Only a paid (BOOKED) doorstep booking can go out for delivery.",
    },
    "abort-delivery": {
        label: "abort the delivery trip of",
        to: "BOOKED",
        allowed: () => [{ fulfilment: "DELIVERY", status: "OUT_FOR_DELIVERY" }],
        // Clears the trip so a new one can start. History is lost until the BookingEvent audit table exists.
        data: () => ({ outForDeliveryAt: null, deliveryAgentId: null }),
        hint: "Only a booking that is out for delivery can be aborted.",
    },
    delivered: {
        label: "mark delivered",
        to: "DELIVERED",
        allowed: () => [
            { fulfilment: "PICKUP", status: "BOOKED" },
            { fulfilment: "DELIVERY", status: "OUT_FOR_DELIVERY" },
        ],
        data: (staffId, now) => ({ deliveredAt: now, deliveredBy: staffId }),
        hint: "Pickup bookings are delivered from BOOKED; doorstep bookings must be out for delivery first.",
    },
    "out-for-collection": {
        label: "mark out for collection",
        to: "OUT_FOR_COLLECTION",
        allowed: (now) => [
            { fulfilment: "DELIVERY", status: "RETURN_REQUESTED" },
            { fulfilment: "DELIVERY", status: "DELIVERED", endAt: { lt: now } }, // overdue
        ],
        data: (staffId, now) => ({ outForCollectionAt: now, collectionAgentId: staffId }),
        hint: "Collection starts once the customer requests a return or the rental period has ended (doorstep bookings only).",
    },
    returned: {
        label: "mark returned",
        to: "RETURNED",
        allowed: () => [
            { fulfilment: "PICKUP", status: { in: ["DELIVERED", "RETURN_REQUESTED"] } },
            { fulfilment: "DELIVERY", status: "OUT_FOR_COLLECTION" },
        ],
        data: (staffId, now) => ({ returnedAt: now, returnedBy: staffId }),
        hint: "Doorstep bookings must be out for collection first; pickup bookings must be delivered.",
    },
    cancel: {
        label: "cancel",
        to: "CANCELLED",
        needsReason: true,
        allowed: () => [{ status: { in: ["BOOKED", "OUT_FOR_DELIVERY"] } }],
        data: (staffId, now, reason) => ({ cancelledAt: now, cancelledBy: staffId, cancelReason: reason }),
        hint: "Staff can cancel only before the vehicle is delivered.",
        // Every staff-cancellable booking is paid, and cancelledBy is not the customer → full refund
        after: async (id) => {
            const b = await prisma.booking.findUnique({
                where: { id },
                select: { id: true, customerId: true, cancelledBy: true },
            });
            const refund = await requestRefundSafely(b);
            return { refund: refund ? { amount: refund.amount, status: refund.status } : null };
        },
    },
};

// One conditional update per button: it succeeds only from an allowed state, so a step
// can't be skipped or done twice, even when two staff members press at the same moment.
const applyTransition = (action) => async (req, res) => {
    const t = TRANSITIONS[action];
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) return res.status(400).json({ msg: "Invalid booking id" });

        let reason = null;
        if (t.needsReason) {
            const raw = req.body?.reason;
            if (typeof raw !== "string" || raw.trim() === "" || raw.trim().length > MAX_REASON) {
                return res.status(400).json({ msg: `reason is required (max ${MAX_REASON} characters)` });
            }
            reason = raw.trim();
        }

        const now = new Date();
        const { count } = await prisma.booking.updateMany({
            where: { id, agencyId: req.agencyId, OR: t.allowed(now) },
            data: { status: t.to, ...t.data(req.user, now, reason) },
        });
        if (count === 1) {
            const extra = t.after ? await t.after(id) : {};
            return res.status(200).json({ msg: "Booking updated", booking: { id, status: t.to }, ...extra });
        }

        // Nothing changed: read only to choose the message
        const b = await prisma.booking.findFirst({
            where: { id, agencyId: req.agencyId },
            select: { status: true, fulfilment: true },
        });
        if (!b) return res.status(404).json({ msg: "Booking not found" });
        return res.status(409).json({ msg: `Can't ${t.label} a ${b.fulfilment} booking that is ${b.status}. ${t.hint}` });
    } catch (error) {
        console.error(`Staff ${action} Error :`, error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const markOutForDelivery = applyTransition("out-for-delivery");
export const abortDelivery = applyTransition("abort-delivery");
export const markDelivered = applyTransition("delivered");
export const markOutForCollection = applyTransition("out-for-collection");
export const markReturned = applyTransition("returned");
export const cancelByAgency = applyTransition("cancel");

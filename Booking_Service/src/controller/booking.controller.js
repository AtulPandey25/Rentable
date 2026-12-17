import { prisma } from "../db/prisma.js";
import { isValidUuid,isExclusionViolation,parseIndianMobile } from "../utils/validators.js";
import { parseBookingWindow } from "../utils/bookingTime.js";
import { calculatePrice } from "../services/pricing.service.js";
import { getRentableVehicle, AgencyUnavailableError } from "../services/agency.client.js";

const FULFILMENTS = ["PICKUP", "DELIVERY"];
const HOLD_MINUTES = 15; 
const MAX_UNPAID_HOLDS = 2;
const MAX_ADDRESS_LENGTH = 500;
const MAX_NOTE_LENGTH = 300;



export const BLOCKING_STATUSES = [
    "PENDING_PAYMENT", "BOOKED", "OUT_FOR_DELIVERY",
    "DELIVERED", "RETURN_REQUESTED", "OUT_FOR_COLLECTION",
];

const holdsVehicle = (now) => ({
    OR: [
        { status: { in: BLOCKING_STATUSES.filter((s) => s !== "PENDING_PAYMENT") } },
        { status: "PENDING_PAYMENT", holdExpiresAt: { gt: now } },
    ],
});

class BookingConflictError extends Error {
    constructor(message) {
        super(message);
        this.name = "BookingConflictError";
    }
}

const parseDelivery = (body, fulfilment) => {
    if (fulfilment === "PICKUP") {
        return { ok: true, value: { deliveryAddress: null, deliveryLatitude: null, deliveryLongitude: null, deliveryNote: null } };
    }

    const { deliveryAddress, deliveryLat, deliveryLng, deliveryNote } = body;

    if (typeof deliveryAddress !== "string" || deliveryAddress.trim() === "" || deliveryAddress.trim().length > MAX_ADDRESS_LENGTH) {
        return { ok: false, msg: `deliveryAddress is required (max ${MAX_ADDRESS_LENGTH} characters)` };
    }
    if (typeof deliveryLat !== "number" || !Number.isFinite(deliveryLat) || deliveryLat < -90 || deliveryLat > 90) {
        return { ok: false, msg: "deliveryLat must be a number between -90 and 90" };
    }
    if (typeof deliveryLng !== "number" || !Number.isFinite(deliveryLng) || deliveryLng < -180 || deliveryLng > 180) {
        return { ok: false, msg: "deliveryLng must be a number between -180 and 180" };
    }
    if (deliveryNote !== undefined && deliveryNote !== null &&
        (typeof deliveryNote !== "string" || deliveryNote.trim().length > MAX_NOTE_LENGTH)) {
        return { ok: false, msg: `deliveryNote must be text (max ${MAX_NOTE_LENGTH} characters)` };
    }

    return {
        ok: true,
        value: {
            deliveryAddress: deliveryAddress.trim(),
            deliveryLatitude: deliveryLat,
            deliveryLongitude: deliveryLng,
            deliveryNote: deliveryNote?.trim() || null,
        },
    };
};

const isVehicleFree = async (vehicleId, start, end) => {
    const clash = await prisma.booking.findFirst({
        where: {
            vehicleId,
            ...holdsVehicle(new Date()),
            startAt: { lt: end },
            endAt: { gt: start },
        },
        select: { id: true },
    });
    return !clash;
};


export const quoteBooking = async (req, res) => {
    try {
        const { vehicleId, startAt, endAt, fulfilment } = req.body ?? {};
        if (!isValidUuid(vehicleId)) return res.status(400).json({ msg: "Please select a valid vehicle" });
        if (!FULFILMENTS.includes(fulfilment)) return res.status(400).json({ msg: "fulfilment must be PICKUP or DELIVERY" });

         const window = parseBookingWindow(startAt, endAt);
        if (!window.ok) return res.status(400).json({ msg: window.msg });
        const { start, end, hours } = window.value;

        
        const vehicle = await getRentableVehicle(vehicleId);
        if (!vehicle) return res.status(404).json({ msg: "Vehicle not found or not available for booking" });

        const free = await isVehicleFree(vehicleId, start, end);
        if (!free) return res.status(409).json({ msg: "Vehicle is not available for these times" });

        const price = calculatePrice(vehicle, hours, fulfilment);

        return res.status(200).json({
            msg: "Quote generated successfully",
            quote: {
                vehicle: {
                    id: vehicle.id,
                    type: vehicle.type,
                    otherType: vehicle.otherType,
                    brand: vehicle.brand,
                    model: vehicle.model,
                    agency: { id: vehicle.agency?.id, name: vehicle.agency?.name },
                },
                fulfilment,
                startAt: start.toISOString(),
                endAt: end.toISOString(),
                ...price,
            },
        });
    } catch (error) {
        if (error instanceof AgencyUnavailableError) {
            console.error("Quote: Agency unavailable:", error.message);
            return res.status(503).json({ msg: "Service temporarily unavailable, please try again" });
        }
        console.error("Quote Booking Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const createBooking = async (req, res) => {
    try {
        const body = req.body ?? {};
        const { vehicleId, startAt, endAt, fulfilment } = body;
        const customerId = req.user;
        if (!isValidUuid(vehicleId)) return res.status(400).json({ msg: "Please select a valid vehicle" });
        if (!FULFILMENTS.includes(fulfilment)) return res.status(400).json({ msg: "fulfilment must be PICKUP or DELIVERY" });

        const window = parseBookingWindow(startAt, endAt);
        if (!window.ok) return res.status(400).json({ msg: window.msg });
        const { start, end, hours } = window.value;

        const delivery = parseDelivery(body, fulfilment);
        if (!delivery.ok) return res.status(400).json({ msg: delivery.msg });

        const contactPhone = parseIndianMobile(body.contactPhone);
        if (!contactPhone) return res.status(400).json({ msg: "contactPhone must be a valid Indian mobile number" });

        const vehicle = await getRentableVehicle(vehicleId);
        if (!vehicle) return res.status(404).json({ msg: "Vehicle not found or not available for booking" });

        const price = calculatePrice(vehicle, hours, fulfilment);

        const booking = await prisma.$transaction(async (tx) => {
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${customerId}::text))`;
            const now = new Date();
            const unpaid = await tx.booking.count({
                where: { customerId, status: "PENDING_PAYMENT", holdExpiresAt: { gt: now } },
            });
            if (unpaid >= MAX_UNPAID_HOLDS) {
                throw new BookingConflictError(`You already have ${MAX_UNPAID_HOLDS} unpaid bookings. Pay for or cancel one first.`);
            }
            
            await tx.booking.updateMany({
                where: {
                    vehicleId,
                    status: "PENDING_PAYMENT",
                    holdExpiresAt: { lt: now },
                    startAt: { lt: end },
                    endAt: { gt: start },
                },
                data: { status: "EXPIRED" },
            });

            const clash = await tx.booking.findFirst({
                where: {
                    vehicleId,
                    status: { in: BLOCKING_STATUSES },
                    startAt: { lt: end },
                    endAt: { gt: start },
                },
                select: { id: true },
            });
            if (clash) throw new BookingConflictError("Vehicle is not available for these times");
            return tx.booking.create({
                data: {
                    customerId,
                    agencyId: vehicle.agency.id,
                    vehicleId: vehicle.id,
                    agencyName: vehicle.agency.name,
                    vehicleType: vehicle.type === "OTHER" && vehicle.otherType ? vehicle.otherType : vehicle.type,
                    vehicleBrand: vehicle.brand,
                    vehicleModel: vehicle.model,
                    vehicleRegistration: vehicle.registrationNumber,
                    startAt: start,
                    endAt: end,
                    ...price, 
                    fulfilment,
                    ...delivery.value,
                    contactPhone,
                    status: "PENDING_PAYMENT",
                    holdExpiresAt: new Date(now.getTime() + HOLD_MINUTES * 60 * 1000),
                },
            });
        }, { maxWait: 10000, timeout: 10000 });
        return res.status(201).json({
            msg: "Booking created. Complete payment before the hold expires.",
            booking: {
                id: booking.id,
                status: booking.status,
                vehicle: { id: booking.vehicleId, type: booking.vehicleType, brand: booking.vehicleBrand, model: booking.vehicleModel },
                agency: { id: booking.agencyId, name: booking.agencyName },
                fulfilment: booking.fulfilment,
                startAt: booking.startAt,
                endAt: booking.endAt,
                billedHours: booking.billedHours,
                priceBreakdown: booking.priceBreakdown,
                subtotal: booking.subtotal,
                deliveryFee: booking.deliveryFee,
                totalAmount: booking.totalAmount,
                deliveryAddress: booking.deliveryAddress,
                contactPhone: booking.contactPhone,
                holdExpiresAt: booking.holdExpiresAt,
            },
        });
    } catch (error) {
        if (error instanceof BookingConflictError) return res.status(409).json({ msg: error.message });
        if (isExclusionViolation(error)) return res.status(409).json({ msg: "Vehicle was just booked by someone else for these times" });
        if (error instanceof AgencyUnavailableError) {
            console.error("Create booking: Agency unavailable:", error.message);
            return res.status(503).json({ msg: "Service temporarily unavailable, please try again" });
        }
        console.error("Create Booking Error :", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};
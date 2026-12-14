import { prisma } from "../db/prisma.js";
import { isValidUuid, isNotFound, isUniqueViolation } from "../utils/validators.js";
import { geocodeAddress, GeocodingError } from "../services/geocoding.service.js";

const isValidCoordinate = (value, max) =>
    typeof value === "number" && Number.isFinite(value) && value >= -max && value <= max;

// Works out the agency's location from the request body.
// - latitude + longitude sent → used as-is (admin override when geocoding picks the wrong spot)
// - otherwise address sent    → geocoded with OpenCage
// Returns { ok: true, value: { address, latitude, longitude } } or { ok: false, status, msg }.
// Throws GeocodingError when the provider is unavailable.
const resolveLocation = async ({ address, latitude, longitude }, required) => {
    const sentLat = latitude !== undefined;
    const sentLng = longitude !== undefined;
    const sentAddress = address !== undefined;

    if (sentLat !== sentLng) {
        return { ok: false, status: 400, msg: "Send latitude and longitude together" };
    }
    if (!sentAddress && !sentLat) {
        return required
            ? { ok: false, status: 400, msg: "address is required" }
            : { ok: true, value: null };
    }

    let cleanAddress = null;
    if (sentAddress) {
        cleanAddress = typeof address === "string" ? address.trim() : "";
        if (cleanAddress.length < 5 || cleanAddress.length > 300) {
            return { ok: false, status: 400, msg: "address must be 5-300 characters" };
        }
    }

    if (sentLat) {
        if (!isValidCoordinate(latitude, 90) || !isValidCoordinate(longitude, 180)) {
            return { ok: false, status: 400, msg: "latitude must be -90 to 90 and longitude -180 to 180" };
        }
        if (!cleanAddress && required) {
            return { ok: false, status: 400, msg: "address is required" };
        }
        const value = { latitude, longitude };
        if (cleanAddress) value.address = cleanAddress;
        return { ok: true, value };
    }

    const result = await geocodeAddress(cleanAddress);
    if (!result) {
        return { ok: false, status: 400, msg: "Address not found. Add more detail (street, area, city) or send latitude and longitude" };
    }
    return {
        ok: true,
        value: { address: result.formattedAddress, latitude: result.latitude, longitude: result.longitude },
    };
};

const GEOCODING_UNAVAILABLE = { msg: "Address lookup is unavailable right now, try again later" };



const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s-]{7,20}$/; // digits, spaces, dashes, optional leading +

const normalizeName = (name) =>
    typeof name === "string" ? name.trim() : null;

const isValidName = (name) =>
    typeof name === "string" && name.length >= 1 && name.length <= 100;

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : null;

const isValidEmail = (email) =>
    typeof email === "string" && email.length <= 254 && EMAIL_PATTERN.test(email);

const normalizePhone = (phone) => {
    if (phone === undefined || phone === null || phone === "") return { ok: true, value: null };
    if (typeof phone !== "string") return { ok: false };
    const trimmed = phone.trim();
    if (!PHONE_PATTERN.test(trimmed)) return { ok: false };
    return { ok: true, value: trimmed };
};


const AGENCY_STATUSES = ["ACTIVE", "SUSPENDED"];
const isValidStatus = (status) => AGENCY_STATUSES.includes(status);



export const createAgency = async (req, res) => {
    try {
        const { name, contactEmail, contactPhone, firstMemberUserId, address, latitude, longitude } = req.body ?? {};

        const cleanName = normalizeName(name);
        if (!isValidName(cleanName)) {
            return res.status(400).json({ msg: "Name is required (1-100 characters)" });
        }

        
        if (!isValidUuid(firstMemberUserId)) {
            return res.status(400).json({ msg: "firstMemberUserId (the agent's user id) is required" });
        }

        const cleanEmail = normalizeEmail(contactEmail);
        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({ msg: "A valid contact email is required" });
        }

        const phone = normalizePhone(contactPhone);
        if (!phone.ok) {
            return res.status(400).json({ msg: "Contact phone must be 7-20 digits (spaces, dashes and a leading + allowed)" });
        }

        const location = await resolveLocation({ address, latitude, longitude }, true);
        if (!location.ok) {
            return res.status(location.status).json({ msg: location.msg });
        }
        const agency = await prisma.agency.create({
            data: {
                name: cleanName,
                contactEmail: cleanEmail,
                contactPhone: phone.value,
                ...location.value,
                createdBy: req.user,
                members: {
                    create: { userId: firstMemberUserId, addedBy: req.user },
                },
            },
            include: { members: true },
        });

        return res.status(201).json({ msg: "Agency created successfully", agency });
    } catch (error) {
        // AgencyMember.userId is @unique: this agent already belongs to another agency.
        if (isUniqueViolation(error)) {
            return res.status(409).json({ msg: "This user already belongs to an agency" });
        }
        if (error instanceof GeocodingError) {
            console.error("Create agency geocoding failed:", error.message);
            return res.status(502).json(GEOCODING_UNAVAILABLE);
        }
        console.error("Create agency failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const getAgencies = async (req, res) => {
    try {
        const { status } = req.query;
        if (status !== undefined && !isValidStatus(status)) {
            return res.status(400).json({ msg: "status must be ACTIVE or SUSPENDED" });
        }

        const agencies = await prisma.agency.findMany({
            where: status ? { status } : {},
            orderBy: { createdAt: "desc" },
            include: { _count: { select: { members: true } } },
        });

        return res.status(200).json({ agencies });
    } catch (error) {
        console.error("Listing agencies failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const getAgency = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) {
            return res.status(400).json({ msg: "Invalid agency id" });
        }

        const agency = await prisma.agency.findUnique({
            where: { id },
            include: { members: { orderBy: { createdAt: "asc" } } },
        });
        if (!agency) {
            return res.status(404).json({ msg: "Agency not found" });
        }

        return res.status(200).json({ agency });
    } catch (error) {
        console.error("Get agency failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const updateAgency = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) {
            return res.status(400).json({ msg: "Invalid agency id" });
        }

        const { name, contactEmail, contactPhone, address, latitude, longitude } = req.body ?? {};
        const data = {};

        if (name !== undefined) {
            const cleanName = normalizeName(name);
            if (!isValidName(cleanName)) {
                return res.status(400).json({ msg: "Name must be 1-100 characters" });
            }
            data.name = cleanName;
        }

        if (contactEmail !== undefined) {
            const cleanEmail = normalizeEmail(contactEmail);
            if (!isValidEmail(cleanEmail)) {
                return res.status(400).json({ msg: "A valid contact email is required" });
            }
            data.contactEmail = cleanEmail;
        }

        if (contactPhone !== undefined) {
            const phone = normalizePhone(contactPhone); // null or "" clears the phone
            if (!phone.ok) {
                return res.status(400).json({ msg: "Contact phone must be 7-20 digits (spaces, dashes and a leading + allowed)" });
            }
            data.contactPhone = phone.value;
        }

      
        const wantsLocation = address !== undefined || latitude !== undefined || longitude !== undefined;
        if (wantsLocation) {
            const exists = await prisma.agency.findUnique({ where: { id }, select: { id: true } });
            if (!exists) {
                return res.status(404).json({ msg: "Agency not found" });
            }
            const location = await resolveLocation({ address, latitude, longitude }, false);
            if (!location.ok) {
                return res.status(location.status).json({ msg: location.msg });
            }
            Object.assign(data, location.value);
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ msg: "Nothing to update (send name, contactEmail, contactPhone, address or latitude/longitude)" });
        }

        const agency = await prisma.agency.update({ where: { id }, data });
        return res.status(200).json({ msg: "Agency updated successfully", agency });
    } catch (error) {
        if (isNotFound(error)) {
            return res.status(404).json({ msg: "Agency not found" });
        }
        if (error instanceof GeocodingError) {
            console.error("Update agency geocoding failed:", error.message);
            return res.status(502).json(GEOCODING_UNAVAILABLE);
        }
        console.error("Update agency failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};


export const updateAgencyStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) {
            return res.status(400).json({ msg: "Invalid agency id" });
        }

        const { status } = req.body ?? {};
        if (!isValidStatus(status)) {
            return res.status(400).json({ msg: "status must be ACTIVE or SUSPENDED" });
        }

        const agency = await prisma.agency.update({ where: { id }, data: { status } });
        return res.status(200).json({ msg: `Agency is now ${status}`, agency });
    } catch (error) {
        if (isNotFound(error)) {
            return res.status(404).json({ msg: "Agency not found" });
        }
        console.error("Update agency status failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const whoami = (req, res) => {
    return res.status(200).json({ id: req.user, role: req.role });
};

export const getMyAgency = async (req, res) => {
    try {
        const membership = await prisma.agencyMember.findUnique({
            where: { userId: req.user },
            include: { agency: true },
        });
        if (!membership) {
            return res.status(404).json({ msg: "You are not assigned to any agency" });
        }

        return res.status(200).json({
            agency: membership.agency,
            memberSince: membership.createdAt,
        });
    } catch (error) {
        console.error("Get my agency failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

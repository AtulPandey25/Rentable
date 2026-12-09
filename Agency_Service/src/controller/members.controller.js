import { prisma } from "../db/prisma.js";
import { isValidUuid, isUniqueViolation } from "../utils/validators.js";

export const addMember = async (req, res) => {
    try {
        const { id: agencyId } = req.params;
        if (!isValidUuid(agencyId)) {
            return res.status(400).json({ msg: "Invalid agency id" });
        }

        const { userId } = req.body ?? {};
        if (!isValidUuid(userId)) {
            return res.status(400).json({ msg: "A valid userId is required" });
        }

        const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
        if (!agency) {
            return res.status(404).json({ msg: "Agency not found" });
        }
        if (agency.status !== "ACTIVE") {
            return res.status(409).json({ msg: "Cannot add members to a suspended agency" });
        }

        const member = await prisma.agencyMember.create({
            data: {
                userId,
                agencyId,
                addedBy: req.user,
            },
        });

        return res.status(201).json({ msg: "Member added successfully", member });
    } catch (error) {
        if (isUniqueViolation(error)) {
            return res.status(409).json({ msg: "This user already belongs to an agency" });
        }
        console.error("Add member failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const getMembers = async (req, res) => {
    try {
        const { id: agencyId } = req.params;
        if (!isValidUuid(agencyId)) {
            return res.status(400).json({ msg: "Invalid agency id" });
        }

        const agency = await prisma.agency.findUnique({
            where: { id: agencyId },
            select: { id: true },
        });
        if (!agency) {
            return res.status(404).json({ msg: "Agency not found" });
        }

        const members = await prisma.agencyMember.findMany({
            where: { agencyId },
            orderBy: { createdAt: "asc" },
        });

        return res.status(200).json({ members });  
    } catch (error) {
        console.error("Listing members failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const removeMember = async (req, res) => {
    try {
        const { id: agencyId, userId } = req.params;
        if (!isValidUuid(agencyId) || !isValidUuid(userId)) {
            return res.status(400).json({ msg: "Invalid agency id or user id" });
        }

        const result = await prisma.$transaction(async (tx) => {
            const locked = await tx.$queryRaw`
                SELECT id FROM "Agency" WHERE id = ${agencyId}::uuid FOR UPDATE`;
            if (locked.length === 0) {
                return { status: 404, msg: "Agency not found" };
            }

            const member = await tx.agencyMember.findFirst({
                where: { agencyId, userId },
                select: { id: true },
            });
            if (!member) {
                return { status: 404, msg: "Member not found in this agency" };
            }

            const total = await tx.agencyMember.count({ where: { agencyId } });
            if (total <= 1) {
                return {
                    status: 409,
                    msg: "An agency must keep at least one member. Add another member first.",
                };
            }

            await tx.agencyMember.delete({ where: { id: member.id } });
            return { status: 200, msg: "Member removed successfully" };
        }, {
            maxWait: 10000,
            timeout: 10000,
        });

        return res.status(result.status).json({ msg: result.msg });
    } catch (error) {
        console.error("Remove member failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

import { verify } from "../services/authservice.js";
import { prisma } from "../db/prisma.js";

export const authCheck = (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) return res.status(401).json({ msg: "Unauthorize" });
        const exists = verify(token);
        req.user = exists.id;
        req.role = exists.role;
        return next();
    } catch (error) {
        console.error("Authentication check failed:", error);
        return res.status(401).json({ msg: "Unauthorize" });
    }
};

export const requireAdmin = async (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ msg: "Authentication required" });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user },
            select: { role: true, isActive: true },
        });

        if (!user || !user.isActive) {
            return res.status(401).json({ msg: "Authentication required" });
        }
        if (user.role !== "ADMIN") {
            return res.status(403).json({ msg: "Admin access required" });
        }

        return next();
    } catch (error) {
        console.error("Admin authorization check failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};
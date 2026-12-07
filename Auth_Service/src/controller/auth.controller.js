import { randomBytes,randomUUID } from "node:crypto";
import { createToken,createRefreshToken,hashRefreshToken } from "../services/authservice.js";
import { hashPassword, compareHash } from "../services/bcrypt.js";
import { prisma } from "../db/prisma.js";

const DUMMY_HASH = await hashPassword("timing-equalizer-not-a-real-password");


const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt silently ignores anything after 72 bytes

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : null;

const isValidEmail = (email) =>
    typeof email === "string" && email.length <= 254 && EMAIL_PATTERN.test(email);

const isValidName = (name) =>
    typeof name === "string" && name.trim().length >= 1 && name.trim().length <= 100;

const passwordError = (password) => {
    if (typeof password !== "string") return "Password is required";
    if (password.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
    if (Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES) return `Password must be at most ${PASSWORD_MAX_BYTES} bytes`;
    return null;
};

const isUniqueViolation = (error) => error?.code === "P2002";

const issueAuthToken=async (user,res)=>{
    const refreshToken=createRefreshToken();

    await prisma.refreshToken.create({
        data:{
            userId:user.id,
            tokenHash:hashRefreshToken(refreshToken),
            familyId:randomUUID(),
            expiresAt:new Date(Date.now()+7*24*60*60*1000),
        }
    });

    res.cookie("token",createToken(user.id, user.role.toLowerCase()),{
            httpOnly: true,
            sameSite: "lax",    
            maxAge: 15 * 60 * 1000,
            secure: process.env.NODE_ENV === "production",
            path:"/",
        });

    res.cookie("refreshToken",refreshToken,{
            httpOnly: true,
            sameSite: "lax",    
            maxAge: 7 *24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === "production",
            path:"/auth",
        });
};

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body ?? {};
        const role = "CUSTOMER";
        const normalEmail = normalizeEmail(email);
        if (!isValidName(name)) return res.status(400).json({ msg: "Name is required (max 100 characters)" });
        if (!isValidEmail(normalEmail)) return res.status(400).json({ msg: "A valid email is required" });
        const pwError = passwordError(password);
        if (pwError) return res.status(400).json({ msg: pwError });

        const already = await prisma.user.findUnique({
            where: { email: normalEmail }
        });
        if (already) return res.status(409).json({ msg: "user already existssss" });

        const hashedPassword = await hashPassword(password);
        const data = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalEmail,
                role,
                passwordHash: hashedPassword,
            },
        });
        await issueAuthToken(data,res);
        return res.status(201).json({
            msg: "user created successfully",
            user: {
                userId: data.id,
                name: data.name,
                role: data.role.toLowerCase(),
                email: data.email,
            },
        });
    } catch (error) {
        if (isUniqueViolation(error)) return res.status(409).json({ msg: "user already existssss" });
        console.error("Registration failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};
        const normalEmail = normalizeEmail(email);
        if (!normalEmail || typeof password !== "string" || !password) {
            return res.status(400).json({ msg: "Email and password are required" });
        }
        const data = await prisma.user.findUnique({
            where: { email: normalEmail }
        });
        const passwordOk = await compareHash(password, data?.passwordHash ?? DUMMY_HASH);
        if (!data || !data.isActive || !passwordOk) return res.status(401).json({ msg: "Invalid Email or Password" });

        await issueAuthToken(data,res);
        return res.status(200).json({
            msg: "User Logged in successfully",
            user: {
                userId: data.id,
                name: data.name,
                role: data.role.toLowerCase(),
                email: data.email,
                mustChangePassword: data.mustChangePassword,
            },
        });
    } catch (error) {
        console.error("Login failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

const clearAuthCookies = (res) => {
    const common = {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
    };

    res.clearCookie("token", { ...common, path: "/" });
    res.clearCookie("refreshToken", { ...common, path: "/auth" });
};

export const logout = async (req, res) => {
    try {
        const rawToken = req.cookies?.refreshToken;

        if (typeof rawToken === "string") {
            await prisma.refreshToken.updateMany({
                where: {
                    tokenHash: hashRefreshToken(rawToken),
                    revokedAt: null,
                },
                data: { revokedAt: new Date() },
            });
        }
        
        clearAuthCookies(res);
        return res.status(200).json({ msg: "Logged Out Succcessfully" });
    } catch (error) {
        console.error("Logout failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};


export const getMe=async (req,res)=>{
    try{
        const data =await prisma.user.findUnique({
            where:{id:req.user}
        });

        if(!data ||!data.isActive) return res.status(401).json({msg:"Unauthorize"});

        return res.status(200).json({
            user:{
                userId: data.id,
                name: data.name,
                role: data.role.toLowerCase(),
                email: data.email,
                mustChangePassword: data.mustChangePassword,
            }
        })
    }catch(error){
        console.error("Get current user failed:", error);
        return res.status(500).json({msg:"Internal Server Error"})
    }
}

export const createAgent = async (req, res) => {
    try {
        const { name, email } = req.body ?? {};
        const normalEmail = normalizeEmail(email);
        if (!isValidName(name) || !isValidEmail(normalEmail)) {
            return res.status(400).json({ msg: "A name and valid email are required" });
        }
        const already = await prisma.user.findUnique({
            where: { email: normalEmail }
        });
        if (already) return res.status(409).json({ msg: "user already existssss" });

        const temporaryPassword = randomBytes(18).toString("base64url");
        const data = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalEmail,
                role: "AGENT",
                passwordHash: await hashPassword(temporaryPassword),
                mustChangePassword: true,
            },
        });

        return res.status(201).json({
            msg: "Agent created successfully. Share the temporary password securely.",
            agent: {
                userId: data.id,
                name: data.name,
                role: data.role.toLowerCase(),
                email: data.email,
            },
            temporaryPassword,
        });
    } catch (error) {
        if (isUniqueViolation(error)) return res.status(409).json({ msg: "user already existssss" });
        console.error("Agent creation failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body ?? {};
        if (typeof currentPassword !== "string" || !currentPassword) {
            return res.status(400).json({ msg: "Current password is required" });
        }
        const pwError = passwordError(newPassword);
        if (pwError) return res.status(400).json({ msg: pwError });

        const data = await prisma.user.findUnique({
            where: { id: req.user },
        });
        if (!data || !data.isActive) {
            return res.status(401).json({ msg: "Unauthorize" });
        }

        const currentPasswordMatches = await compareHash(currentPassword, data.passwordHash);
        if (!currentPasswordMatches) {
            return res.status(401).json({ msg: "Current password is incorrect" });
        }
        if (currentPassword === newPassword) {
            return res.status(400).json({ msg: "New password must be different from the current password" });
        }

        const passwordHash = await hashPassword(newPassword);
        const now = new Date();

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: data.id },
                data: {
                    passwordHash,
                    mustChangePassword: false,
                },
            });

            await tx.refreshToken.updateMany({
                where: {
                    userId: data.id,
                    revokedAt: null,
                },
                data: { revokedAt: now },
            });
        });

        clearAuthCookies(res);
        return res.status(200).json({ msg: "Password changed successfully. Please log in again." });
    } catch (error) {
        console.error("Password change failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};


export const refresh = async (req, res) => {
    const rawToken = req.cookies?.refreshToken;

    if (typeof rawToken !== "string") {
        clearAuthCookies(res);
        return res.status(401).json({ msg: "Invalid or expired refresh token" });
    }

    try {
        const session = await prisma.refreshToken.findUnique({
            where: { tokenHash: hashRefreshToken(rawToken) },
            include: { user: true },
        });

        if (!session) {
            clearAuthCookies(res);
            return res.status(401).json({ msg: "Invalid or expired refresh token" });
        }

        const now = new Date();

        if (session.revokedAt) {
            await prisma.refreshToken.updateMany({
                where: { familyId: session.familyId, revokedAt: null },
                data: { revokedAt: now },
            });
            clearAuthCookies(res);
            return res.status(401).json({ msg: "Invalid or expired refresh token" });
        }

        if (session.expiresAt <= now || !session.user.isActive) {
            await prisma.refreshToken.updateMany({
                where: { familyId: session.familyId, revokedAt: null },
                data: { revokedAt: now },
            });
            clearAuthCookies(res);
            return res.status(401).json({ msg: "Invalid or expired refresh token" });
        }

        const nextToken = createRefreshToken();
        const rotated = await prisma.$transaction(async (tx) => {
            const result = await tx.refreshToken.updateMany({
                where: {
                    id: session.id,
                    revokedAt: null,
                    expiresAt: { gt: now },
                },
                data: { revokedAt: now },
            });

            if (result.count !== 1) return false;

            await tx.refreshToken.create({
                data: {
                    userId: session.userId,
                    tokenHash: hashRefreshToken(nextToken),
                    familyId: session.familyId,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            });

            return true;
        });

        if (!rotated) {
            await prisma.refreshToken.updateMany({
                where: { familyId: session.familyId, revokedAt: null },
                data: { revokedAt: now },
            });
            clearAuthCookies(res);
            return res.status(401).json({ msg: "Invalid or expired refresh token" });
        }

        res.cookie("token", createToken(session.user.id, session.user.role.toLowerCase()), {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 15 * 60 * 1000,
        });

        res.cookie("refreshToken", nextToken, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/auth",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({ msg: "Token refreshed" });
    } catch (error) {
        console.error("Token refresh failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};
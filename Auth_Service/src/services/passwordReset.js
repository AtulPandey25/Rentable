import { randomBytes, createHash } from "node:crypto";
import { redisClient } from "./reddis.js";

// Reset links live 30 minutes and work once.
// Redis keeps only the SHA-256 of the token, so a leaked Redis dump can't be used to reset anyone.
export const RESET_TTL_SECONDS = 30 * 60;

const prefix = `auth:${process.env.NODE_ENV || "development"}:reset`;
const tokenKey = (hash) => `${prefix}:token:${hash}`;
const userKey = (userId) => `${prefix}:user:${userId}`;

const hashResetToken = (token) => createHash("sha256").update(token).digest("hex");

// Makes a new reset token for a user. Any older link for the same user stops working.
export const createResetToken = async (userId) => {
    const token = randomBytes(32).toString("base64url");
    const hash = hashResetToken(token);
    const expiration = { type: "EX", value: RESET_TTL_SECONDS };

    const oldHash = await redisClient.get(userKey(userId));

    const tx = redisClient.multi();
    if (oldHash) tx.del(tokenKey(oldHash));
    tx.set(tokenKey(hash), userId, { expiration });
    tx.set(userKey(userId), hash, { expiration });
    await tx.exec();

    return token;
};

// Returns the userId the token belongs to, or null. GETDEL makes it single use:
// two requests racing with the same token, only one gets the userId back.
export const consumeResetToken = async (token) => {
    if (typeof token !== "string" || token.length < 20 || token.length > 100) return null;

    const hash = hashResetToken(token);
    const userId = await redisClient.getDel(tokenKey(hash));
    if (!userId) return null;

    await redisClient.del(userKey(userId));
    return userId;
};

// Until Notification_Service sends emails, print the link in development so the flow can be tested.
export const sendResetLink = async (user, token) => {
    const link = `${process.env.CLIENT_ORIGIN}/reset-password?token=${token}`;

    if (process.env.NODE_ENV !== "production") {
        console.log(`[dev] password reset link for ${user.email}: ${link}`);
    }
    // TODO: email the link through a direct internal call to Notification_Service (or nodemailer here).
    // Never send it as a Kafka event: the token is a key to the account and Kafka keeps messages for days.
};

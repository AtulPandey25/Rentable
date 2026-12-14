import { createClient } from "redis";

if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL must be set to connect Booking_Service to Redis.");
}

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

let lastErrorLog = 0;

redisClient.on("error", (error) => {
    if (Date.now() - lastErrorLog > 60_000) {
        lastErrorLog = Date.now();
        console.error("Redis connection Error:", error.code ?? error.message);
    }
});

export const isCacheReady = () => redisClient.isReady;

export const connectRedis = async () => {
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }
};

import {rateLimit} from "express-rate-limit";
import { redisClient} from "../services/reddis.js";
import {RedisStore} from "rate-limit-redis";

const createRedisStore = (name) =>
    new RedisStore({
        sendCommand: (...args) => redisClient.sendCommand(args),
        prefix: `auth:${process.env.NODE_ENV || "development"}:${name}:`,
});


export const loginLimiter=rateLimit({
    windowMs:15*60*1000,
    limit:5,
    standardHeaders:true,
    legacyHeaders:false,
    skipSuccessfulRequests: true,
    store: createRedisStore("login"),
    message:{msg:"Too many login attempts. Try again later"}
});

export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("register"),
    message: { msg: "Too many registration attempts. Try again later" },
});

export const changePasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    keyGenerator: (req) => `user:${req.user}`,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("password"),
    message: { msg: "Too many password change attempts. Try again later" },
});

export const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("refresh"),
    message: { msg: "Too many refresh requests. Try again later" },
});

export const createAgentLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    keyGenerator: (req) => `admin:${req.user}`,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("agent"),
    message: { msg: "Too many agent creation requests. Try again later" },
});
export const forgotPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("forgot"),
    message: { msg: "Too many reset requests. Try again later" },
});

export const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("reset"),
    message: { msg: "Too many reset attempts. Try again later" },
});

export const updateProfileLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => `user:${req.user}`,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    store: createRedisStore("profile"),
    message: { msg: "Too many profile updates. Try again later" },
});

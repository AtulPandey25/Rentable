import { Router } from "express";
import { authCheck, requireAdmin } from "../middlewares/auth.middleware.js";
import {
    register,
    login,
    logout,
    getMe,
    createAgent,
    changePassword,
    refresh
} from "../controller/auth.controller.js";
import {
    loginLimiter,
    registerLimiter,
    changePasswordLimiter,
    refreshLimiter,
    createAgentLimiter,
} from "../middlewares/auth.ratelimit.js";

const router = Router();

router.post("/signin", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", authCheck, getMe);
router.post("/change-password", authCheck, changePasswordLimiter, changePassword);
router.post("/admin/agents", authCheck, requireAdmin, createAgentLimiter, createAgent);
router.post("/refresh", refreshLimiter, refresh);

export default router;

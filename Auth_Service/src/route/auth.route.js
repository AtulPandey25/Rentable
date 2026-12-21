import { Router } from "express";
import { authCheck, requireAdmin } from "../middlewares/auth.middleware.js";
import {
    register,
    login,
    logout,
    getMe,
    updateMe,
    createAgent,
    changePassword,
    forgotPassword,
    resetPassword,
    refresh
} from "../controller/auth.controller.js";
import {
    loginLimiter,
    registerLimiter,
    changePasswordLimiter,
    refreshLimiter,
    createAgentLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
    updateProfileLimiter,
} from "../middlewares/auth.ratelimit.js";

const router = Router();

router.post("/signin", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", authCheck, getMe);
router.patch("/me", authCheck, updateProfileLimiter, updateMe);
router.post("/change-password", authCheck, changePasswordLimiter, changePassword);
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/reset-password", resetPasswordLimiter, resetPassword);
router.post("/admin/agents", authCheck, requireAdmin, createAgentLimiter, createAgent);
router.post("/refresh", refreshLimiter, refresh);

export default router;

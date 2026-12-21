import {Router} from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { createOrder,getPaymentStatus } from "../controller/payment.controller.js";

const router= Router();
router.post("/orders/",authCheck,requireRole("customer"),createOrder);
router.get("/:bookingId", authCheck, requireRole("customer"), getPaymentStatus);

export default router;
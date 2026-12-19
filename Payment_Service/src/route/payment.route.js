import {Router} from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { createOrder } from "../controller/payment.controller.js";

const router= Router();
router.post("/orders/",authCheck,requireRole("customer"),createOrder);

export default router;
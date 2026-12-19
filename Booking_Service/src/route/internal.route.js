import { Router } from "express";
import { requireInternal } from "../middlewares/internal.middleware.js";
import { getBookingForPayment, extendHold, confirmPayment } from "../controller/internal.controller.js";

const router = Router();

router.use(requireInternal);  

router.get("/:id", getBookingForPayment);
router.post("/:id/extend-hold", extendHold);
router.post("/:id/confirm", confirmPayment);

export default router;
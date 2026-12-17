import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { quoteBooking,createBooking } from "../controller/booking.controller.js";
import { myBookings, getMyBooking, cancelMyBooking, requestReturn } from "../controller/customer.controller.js";

const router = Router();

router.post("/quote", authCheck, requireRole("customer"), quoteBooking);
router.post("/", authCheck, requireRole("customer"), createBooking);
router.get("/me", authCheck, requireRole("customer"), myBookings);
router.get("/:id", authCheck, requireRole("customer"), getMyBooking);
router.patch("/:id/cancel", authCheck, requireRole("customer"), cancelMyBooking);
router.patch("/:id/return", authCheck, requireRole("customer"), requestReturn);

export default router;

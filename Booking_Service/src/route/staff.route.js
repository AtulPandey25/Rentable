import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { requireAgentAgency } from "../middlewares/agentAgency.middleware.js";
import {
    listAgencyBookings, getAgencyBooking,
    markOutForDelivery, abortDelivery, markDelivered,
    markOutForCollection, markReturned, cancelByAgency,
} from "../controller/staff.controller.js";

const router = Router();

// Every staff route: logged in, role agent, member of an ACTIVE agency (sets req.agencyId)
router.use(authCheck, requireRole("agent"), requireAgentAgency);

router.get("/", listAgencyBookings);
router.get("/:id", getAgencyBooking);
router.patch("/:id/out-for-delivery", markOutForDelivery);
router.patch("/:id/abort-delivery", abortDelivery);
router.patch("/:id/delivered", markDelivered);
router.patch("/:id/out-for-collection", markOutForCollection);
router.patch("/:id/returned", markReturned);
router.patch("/:id/cancel", cancelByAgency);

export default router;

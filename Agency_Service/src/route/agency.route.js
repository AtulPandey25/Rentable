import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import {
    createAgency,
    whoami,
    getAgencies,
    getAgency,
    updateAgency,
    updateAgencyStatus,
    getMyAgency,
} from "../controller/agency.controller.js";
import { getAgencyImageSignature, setAgencyImage, removeMyAgencyImage, adminRemoveAgencyImage } from "../controller/agency.image.controller.js";
import { requireAgencyMember } from "../middlewares/vehical.middleware.js";
import MembersRouter from "./members.route.js";

const router = Router();


router.get("/whoami", authCheck, whoami);
router.get("/me", authCheck, requireRole("agent"), getMyAgency);
router.post("/me/image/signature", authCheck, requireRole("agent"), requireAgencyMember, getAgencyImageSignature);
router.put("/me/image", authCheck, requireRole("agent"), requireAgencyMember, setAgencyImage);
router.delete("/me/image", authCheck, requireRole("agent"), requireAgencyMember, removeMyAgencyImage);
router.post("/", authCheck, requireRole("admin"), createAgency);
router.get("/", authCheck, requireRole("admin"), getAgencies);
router.get("/:id", authCheck, requireRole("admin"), getAgency);
router.patch("/:id", authCheck, requireRole("admin"), updateAgency);
router.patch("/:id/status", authCheck, requireRole("admin"), updateAgencyStatus);
router.delete("/:id/image", authCheck, requireRole("admin"), adminRemoveAgencyImage);

router.use("/:id/members", MembersRouter);

export default router;

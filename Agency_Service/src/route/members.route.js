import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { addMember, getMembers, removeMember } from "../controller/members.controller.js";


const router = Router({ mergeParams: true });

router.post("/", authCheck, requireRole("admin"), addMember);
router.get("/", authCheck, requireRole("admin"), getMembers);
router.delete("/:userId", authCheck, requireRole("admin"), removeMember);

export default router;

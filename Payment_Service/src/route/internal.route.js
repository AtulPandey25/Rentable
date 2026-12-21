import { Router } from "express";
import { requireInternal } from "../middlewares/internal.middleware.js";
import { requestRefund } from "../controller/internal.controller.js";

const router = Router();
router.use(requireInternal);
router.post("/refunds", requestRefund);

export default router;
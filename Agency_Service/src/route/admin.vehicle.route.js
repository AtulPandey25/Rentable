import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { getAllVehicles, getVehicleById, blockVehicle, unblockVehicle, adminDeleteVehicleImage } from "../controller/admin.vehicle.controller.js";

const router = Router();


router.use(authCheck, requireRole("admin"));

router.get("/", getAllVehicles);
router.get("/:id", getVehicleById);
router.patch("/:id/block", blockVehicle);
router.patch("/:id/unblock", unblockVehicle);
router.delete("/:id/images/:imageId", adminDeleteVehicleImage);
export default router;

import { Router } from "express";
import { authCheck, requireRole } from "../middlewares/auth.middleware.js";
import { requireAgencyMember } from "../middlewares/vehical.middleware.js";
import { createVehical, getMyVehicles, getMyVehicle, updateVehicle,updateVehicleStatus,getImageUploadSignature,addVehicleImage,deleteVehicleImage } from "../controller/vehical.controller.js";

const router = Router();


router.use(authCheck, requireRole("agent"), requireAgencyMember);

router.post("/", createVehical);
router.get("/", getMyVehicles);
router.get("/:id", getMyVehicle);
router.patch("/:id", updateVehicle);
router.patch("/:id/status",updateVehicleStatus)
router.post("/:id/images/signature",getImageUploadSignature)
router.post("/:id/images",addVehicleImage)
router.delete("/:id/images/:imageId",deleteVehicleImage)
export default router;
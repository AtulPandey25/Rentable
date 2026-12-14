import { Router } from "express";
import { getNearbyAgencies, getCatalogVehicles, getCatalogVehicle } from "../controller/catalog.controller.js";

const router = Router();


router.get("/agencies", getNearbyAgencies);
router.get("/vehicles", getCatalogVehicles);
router.get("/vehicles/:id", getCatalogVehicle);
export default router;

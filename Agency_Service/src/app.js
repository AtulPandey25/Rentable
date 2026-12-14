import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./services/connection.js";
import AgencyRouter from "./route/agency.route.js";
import VehicleRouter from "./route/vehical.route.js";
import AdminVehicleRouter from "./route/admin.vehicle.route.js";
import CatalogRouter from "./route/catalog.route.js";

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN;

app.use(
    cors({
        origin: clientOrigin || false,
        credentials: true,
    }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/agencies", AgencyRouter);
app.use("/vehicles", VehicleRouter);
app.use("/admin/vehicles", AdminVehicleRouter);
app.use("/catalog", CatalogRouter);

const PORT = process.env.PORT || 4001;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log("Agency_Service listening on PORT :", PORT);
        });
    } catch (error) {
        console.error("Agency_Service failed to start:", error);
        process.exit(1);
    }
};

export { app, startServer };

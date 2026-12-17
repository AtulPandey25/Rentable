import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./services/connection.js";
import { connectRedis } from "./services/redis.service.js";
import bookingRouter from "./route/booking.route.js";
import staffRouter from "./route/staff.route.js";
import { startExpireHoldsJob } from "./jobs/cron.js";
import internalRouter from "./route/internal.route.js";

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

app.get("/health", (req, res) => {
    return res.status(200).json({ status: "ok", service: "booking" });
});

app.use("/bookings", bookingRouter);
app.use("/agency/bookings", staffRouter);
app.use("/internal/bookings", internalRouter);

const PORT = process.env.PORT || 4002;

const startServer = async () => {
    try {
        await connectDB();
        // Redis is only a cache here: start without it and keep retrying in the background.
        connectRedis().catch((error) => console.error("Redis not available yet:", error.message));
        startExpireHoldsJob();
        app.listen(PORT, () => {
            console.log("Booking_Service listening on PORT :", PORT);
        });
    } catch (error) {
        console.error("Booking_Service failed to start:", error);
        process.exit(1);
    }
};

export { app, startServer };

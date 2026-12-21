import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./services/connection.js";
import paymentRouter from "./route/payment.route.js";
import { razorpayWebhook } from "./controller/webhook.controller.js";
import internalRouter from "./route/internal.route.js";
import { startReconcileJob } from "./jobs/reconcile.js";

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN;

app.use(
    cors({
        origin: clientOrigin || false,
        credentials: true,
    }),
);

// Must stay BEFORE express.json(): the Razorpay signature is checked on the exact raw bytes,
// which express.json() throws away. No authCheck: the signature is the authentication.
app.post("/payments/webhook", express.raw({ type: "application/json" }), razorpayWebhook);

app.use(express.json());
app.use(cookieParser());


app.use("/payments",paymentRouter);
app.use("/internal/payments", internalRouter);

app.get("/health", (req, res) => {
    return res.status(200).json({ status: "ok", service: "payment" });
});

const PORT = process.env.PORT || 4003;

const startServer = async () => {
    try {
        await connectDB();
        startReconcileJob();
        app.listen(PORT, () => {
            console.log("Payment_Service listening on PORT :", PORT);
        });
    } catch (error) {
        console.error("Payment_Service failed to start:", error);
        process.exit(1);
    }
};

export { app, startServer };

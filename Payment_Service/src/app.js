import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./services/connection.js";
import paymentRouter from "./route/payment.route.js";


const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN;

app.use(
    cors({
        origin: clientOrigin || false,
        credentials: true,
    }),
);

// The Razorpay webhook route must be registered HERE, before express.json(), with express.raw():
// its signature is checked against the exact raw bytes, which express.json() throws away.

app.use(express.json());
app.use(cookieParser());


app.use("/payments",paymentRouter);

app.get("/health", (req, res) => {
    return res.status(200).json({ status: "ok", service: "payment" });
});

const PORT = process.env.PORT || 4003;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log("Payment_Service listening on PORT :", PORT);
        });
    } catch (error) {
        console.error("Payment_Service failed to start:", error);
        process.exit(1);
    }
};

export { app, startServer };

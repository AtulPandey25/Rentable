import "dotenv/config";
import { startServer } from "./app.js";


const REQUIRED_ENV = [
    "DATABASE_URL",
    "JWT_SECRET",
    "BOOKING_SERVICE_URL",
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET",
    "INTERNAL_API_KEY",
];

for (const name of REQUIRED_ENV) {
    if (!process.env[name]) {
        throw new Error(`${name} must be set (see .env.example).`);
    }
}

await startServer();

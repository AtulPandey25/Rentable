import "dotenv/config";
import { startServer } from "./app.js";

for (const name of ["JWT_SECRET", "AGENCY_SERVICE_URL","INTERNAL_API_KEY","PAYMENT_SERVICE_URL"]) {
    if (!process.env[name]) {
        throw new Error(`${name} must be set (see .env.example).`);
    }
}

await startServer();

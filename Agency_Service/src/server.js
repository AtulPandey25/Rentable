import "dotenv/config";
import { startServer } from "./app.js";

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set (same value as Auth_Service).");
}

await startServer();

import "dotenv/config";
import { startServer } from "./app.js";

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set.");
}

await startServer();

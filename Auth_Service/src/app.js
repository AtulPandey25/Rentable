import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./services/connection.js";
import AuthRouter from "./route/auth.route.js";
import { connectRedis } from "./services/reddis.js";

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
app.use("/auth", AuthRouter);
app.set("trust proxy",1);

const PORT = process.env.PORT || 4000;

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();
        app.listen(PORT, () => {
            console.log("Listening on PORT :", PORT);
        });
    } catch (error) {
        console.error("Auth_Service failed to start:", error);
        process.exit(1);
    }
};

export { app, startServer };

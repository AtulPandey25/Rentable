import { prisma } from "../db/prisma.js";

const connectDB = async () => {
    await prisma.$connect();
};

export default connectDB;

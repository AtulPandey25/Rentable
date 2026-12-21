import cron from "node-cron";
import { prisma } from "../db/prisma.js";
import { requestRefundSafely } from "../services/refund.service.js";

const EVERY_HOUR = "0 * * * *";
const EVERY_MINUTE="* * * * *";
let isRunning = false;

export const expireHolds=async()=>{
    if(isRunning) return;
    isRunning=true;
    try{
        const {count}=await prisma.booking.updateMany({
            where:{
                status:"PENDING_PAYMENT",
                holdExpiresAt:{
                    lt:new Date()}},
                data:{status:"EXPIRED"},
        })
        if (count > 0) console.log(`expireHolds: marked ${count} booking(s) EXPIRED`);
    }catch(error){
        console.error("Cron Job Error :",error)
    }finally{
        isRunning=false;
    }
}

export const retryRefunds = async () => {
    try {
        const due = await prisma.booking.findMany({
            where: { status: "CANCELLED", paymentId: { not: null }, refundRequestedAt: null },
            select: { id: true, customerId: true, cancelledBy: true },
            take: 50,
        });
        for (const b of due) await requestRefundSafely(b);
        if (due.length > 0) console.log(`retryRefunds: retried ${due.length} refund request(s)`);
    } catch (error) {
        console.error("retryRefunds Error :", error);
    }
};

export const startExpireHoldsJob=()=>{
    const runAll = async () => {
        await expireHolds();
        await retryRefunds();
    };
    runAll();
    const task = cron.schedule(EVERY_HOUR, runAll);
    console.log("Expire holds + refund retry job scheduled (hourly)");
    return task;
}


import cron from "node-cron";
import { prisma } from "../db/prisma.js";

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

export const startExpireHoldsJob=()=>{
    expireHolds();
    const task=cron.schedule(EVERY_HOUR,expireHolds);
    console.log("Expire Holds Job Schduled")
    return task;
}


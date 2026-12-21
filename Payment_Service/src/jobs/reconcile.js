import cron from "node-cron";
import { prisma } from "../db/prisma.js";
import { razorpay } from "../services/razorpay.js";
import { finishCapturedPayment, sendRefund, handlePaymentCaptured } from "../services/paymentFlow.service.js";

const EVERY_HOUR = "0 * * * *";
const GRACE_MS = 10 * 60 * 1000;            // let webhooks do their job first
const LOOKBACK_MS = 24 * 60 * 60 * 1000;    // ignore orders older than a day
const BATCH = 50;
let isRunning = false;

// One failing item must not stop the others
const safely = async (label, fn) => {
    try {
        await fn();
    } catch (error) {
        console.error(`reconcile ${label} failed:`, error?.error?.description ?? error.message);
    }
};

export const reconcile = async () => {
    if (isRunning) return;
    isRunning = true;
    try {
        const graceEdge = new Date(Date.now() - GRACE_MS);

        // 1. Money captured, booking never confirmed (Booking was down, crash…)
        const unconfirmed = await prisma.payment.findMany({
            where: { status: "CAPTURED", bookingConfirmedAt: null, capturedAt: { lt: graceEdge } },
            include: { refund: true },
            take: BATCH,
        });
        for (const p of unconfirmed) await safely(`payment ${p.id}`, () => finishCapturedPayment(p));

        // 2. Refunds recorded but never sent to Razorpay
        const unsent = await prisma.refund.findMany({
            where: { razorpayRefundId: null, createdAt: { lt: graceEdge } },
            take: BATCH,
        });
        for (const r of unsent) await safely(`refund ${r.id}`, () => sendRefund(r));

        // 3. Orders still CREATED: did someone pay and the webhook never arrived?
        const open = await prisma.payment.findMany({
            where: { status: "CREATED", createdAt: { lt: graceEdge, gt: new Date(Date.now() - LOOKBACK_MS) } },
            take: BATCH,
        });
        for (const p of open) {
            await safely(`order ${p.razorpayOrderId}`, async () => {
                const { items } = await razorpay.orders.fetchPayments(p.razorpayOrderId);
                const captured = items.find((item) => item.status === "captured");
                if (captured) await handlePaymentCaptured(captured);
            });
        }
    } finally {
        isRunning = false;
    }
};

export const startReconcileJob = () => {
    reconcile();
    const task = cron.schedule(EVERY_HOUR, reconcile);
    console.log("reconcile job scheduled (hourly)");
    return task;
};
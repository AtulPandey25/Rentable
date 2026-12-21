import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "../db/prisma.js";
import { isUniqueViolation } from "../utils/validators.js";
import { handlePaymentCaptured, markRefund } from "../services/paymentFlow.service.js";
import { BookingUnavailableError } from "../services/booking.client.js";


const isValidSignature = (rawBody, signature) => {
    if (typeof signature !== "string") return false;
    const expected = createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
};

// true  = this event still needs processing (new, or an earlier attempt didn't finish)
// false = already fully processed → skip
const startEvent = async (eventId, type) => {
    try {
        await prisma.webhookEvent.create({ data: { id: eventId, type } });
        return true;
    } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        const existing = await prisma.webhookEvent.findUnique({ where: { id: eventId } });
        return !existing?.processedAt;
    }
};

// POST /payments/webhook — called by Razorpay, not by browsers. The signature is the authentication.
export const razorpayWebhook = async (req, res) => {
    const signature = req.get("x-razorpay-signature");
    const eventId = req.get("x-razorpay-event-id");

    if (!Buffer.isBuffer(req.body) || !isValidSignature(req.body, signature)) {
        return res.status(400).json({ msg: "Invalid signature" });
    }
    if (!eventId) return res.status(400).json({ msg: "Missing event id" });

    let event;
    try {
        event = JSON.parse(req.body.toString("utf8"));
    } catch {
        return res.status(400).json({ msg: "Invalid JSON" });
    }

    try {
        const needsWork = await startEvent(eventId, event.event);
        if (!needsWork) return res.status(200).json({ ok: true, duplicate: true });

        switch (event.event) {
            case "payment.captured": {
                const outcome = await handlePaymentCaptured(event.payload.payment.entity);
                console.log(`Webhook ${eventId} payment.captured → ${outcome}`);
                break;
            }
            case "payment.failed":
                console.log(`Webhook ${eventId}: payment attempt failed for order ${event.payload?.payment?.entity?.order_id}`);
                break;
            case "refund.processed":
                await markRefund(event.payload.refund.entity, "PROCESSED");
                break;
            case "refund.failed":
                await markRefund(event.payload.refund.entity, "FAILED");
                console.error(`Webhook ${eventId}: refund failed, needs attention`);
                break;
            default:
                break;   // events we don't use: acknowledge and ignore
        }

        await prisma.webhookEvent.update({ where: { id: eventId }, data: { processedAt: new Date() } });
        return res.status(200).json({ ok: true });
    } catch (error) {
        if (error instanceof BookingUnavailableError) {
            console.error(`Webhook ${eventId}: Booking unavailable, Razorpay will retry`);
            return res.status(503).json({ msg: "Temporarily unavailable, retry later" });
        }
        console.error(`Webhook ${eventId} failed:`, error.message);
        return res.status(500).json({ msg: "Webhook processing failed" });
    }
};
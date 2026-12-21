const PAYMENT_TIMEOUT_MS = 5000;

export class PaymentUnavailableError extends Error {
    constructor(message = "Payment service unavailable") {
        super(message);
        this.name = "PaymentUnavailableError";
    }
}

export const requestRefund = async ({ bookingId, reason, requestedBy }) => {
    let response;
    try {
        response = await fetch(`${process.env.PAYMENT_SERVICE_URL}/internal/payments/refunds`, {
            method: "POST",
            headers: { "x-internal-key": process.env.INTERNAL_API_KEY, "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, reason, requestedBy }),
            signal: AbortSignal.timeout(PAYMENT_TIMEOUT_MS),
        });
    } catch (error) {
        throw new PaymentUnavailableError(`Payment request failed: ${error.name}`);
    }
    if (response.status === 401) throw new Error("Payment rejected the internal key (check INTERNAL_API_KEY)");
    if (response.status >= 500) throw new PaymentUnavailableError(`Payment answered ${response.status}`);

    const data = await response.json().catch(() => null);
    if (response.status === 200 || response.status === 202) return data.refund;
    throw new Error(`Refund request refused: ${response.status} ${data?.code ?? ""}`);
};
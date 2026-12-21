import { rupees, formatHours } from "../../utils/format.js";

// Renders a quote/booking price exactly as the API built it, so the customer can check the maths.
const UNITS = [
    ["months", "month", "monthly"],
    ["weeks", "week", "weekly"],
    ["days", "day", "daily"],
    ["hours", "hour", "hourly"],
];

export default function PriceBreakdown({ price, className = "" }) {
    const { priceBreakdown: b, billedHours, subtotal, deliveryFee, totalAmount } = price;
    const lines = UNITS.filter(([key]) => b[key] > 0).map(([key, unit, rateKey]) => ({
        label: `${b[key]} ${unit}${b[key] > 1 ? "s" : ""} × ${rupees(b.rates[rateKey])}`,
        amount: b[key] * b.rates[rateKey],
    }));

    return (
        <div className={className}>
            <dl className="divide-y-2 divide-kerb-soft text-[15px]">
                {lines.map((line) => (
                    <div key={line.label} className="flex justify-between gap-4 py-2.5">
                        <dt className="text-asphalt-soft">{line.label}</dt>
                        <dd className="tabular font-medium">{rupees(line.amount)}</dd>
                    </div>
                ))}
                {lines.reduce((s, l) => s + l.amount, 0) !== subtotal && (
                    <div className="flex justify-between gap-4 py-2.5">
                        <dt className="text-asphalt-soft">Package price applied</dt>
                        <dd className="tabular font-medium">{rupees(subtotal)}</dd>
                    </div>
                )}
                <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-asphalt-soft">Doorstep delivery and collection</dt>
                    <dd className="tabular font-medium">{deliveryFee ? rupees(deliveryFee) : "Free pickup"}</dd>
                </div>
            </dl>
            <div className="mt-2 flex items-end justify-between gap-4 border-t-2 border-asphalt pt-4">
                <div>
                    <p className="font-bold">Total</p>
                    <p className="text-[13px] text-muted">{formatHours(billedHours)}, taxes included</p>
                </div>
                <p className="tabular text-[28px] font-extrabold leading-none">{rupees(totalAmount)}</p>
            </div>
        </div>
    );
}

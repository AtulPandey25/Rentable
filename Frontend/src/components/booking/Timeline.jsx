import { Check } from "lucide-react";
import { formatDateTime } from "../../utils/format.js";

// The rental is a real sequence, so numbered steps fit here.
const STEPS = {
    DELIVERY: [
        ["bookedAt", "Booking confirmed", "Payment received"],
        ["outForDeliveryAt", "On the way to you", "The agency has left with your vehicle"],
        ["deliveredAt", "Delivered", "Vehicle handed over at your address"],
        ["outForCollectionAt", "Being collected", "The agency is coming to pick it up"],
        ["returnedAt", "Returned", "Rental complete"],
    ],
    PICKUP: [
        ["bookedAt", "Booking confirmed", "Payment received"],
        ["deliveredAt", "Picked up", "You collected the vehicle from the agency"],
        ["returnedAt", "Returned", "Rental complete"],
    ],
};

export default function Timeline({ timeline, fulfilment }) {
    const steps = STEPS[fulfilment];
    const currentIndex = steps.findIndex(([key]) => !timeline[key]);

    return (
        <ol className="relative">
            {steps.map(([key, title, text], i) => {
                const done = Boolean(timeline[key]);
                const current = i === currentIndex;
                return (
                    <li key={key} className="relative flex gap-4 pb-7 last:pb-0">
                        {i < steps.length - 1 && (
                            <span className={`absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${done ? "bg-asphalt" : "bg-kerb"}`} aria-hidden="true" />
                        )}
                        <span
                            className={`relative flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                                done ? "border-asphalt bg-asphalt text-plate" : current ? "border-asphalt bg-plate text-asphalt" : "border-kerb bg-paper text-muted"
                            }`}
                        >
                            {done ? <Check size={17} strokeWidth={3} aria-hidden="true" /> : i + 1}
                        </span>
                        <div className="pt-1">
                            <p className={`font-semibold ${!done && !current ? "text-muted" : ""}`}>
                                {title}
                                {current && <span className="sr-only"> (current step)</span>}
                            </p>
                            <p className="text-sm text-muted">{done ? formatDateTime(timeline[key]) : text}</p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

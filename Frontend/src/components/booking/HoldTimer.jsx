import { Hourglass } from "lucide-react";
import { formatTime } from "../../utils/format.js";

// Shows how long the slot is reserved. Pass the remaining time as text (e.g. "12:48");
// compute and tick it yourself from holdExpiresAt.
export default function HoldTimer({ remaining = "12:48", expiresAt, compact = false }) {
    if (compact) {
        return (
            <span className="tabular inline-flex items-center gap-1.5 rounded-full bg-plate px-3 py-1 text-[13px] font-bold">
                <Hourglass size={14} strokeWidth={2.5} aria-hidden="true" />
                {remaining} left to pay
            </span>
        );
    }
    return (
        <div className="flex items-center gap-4 rounded-panel border-2 border-asphalt bg-plate p-4" role="timer" aria-live="off">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-asphalt text-plate">
                <Hourglass size={22} strokeWidth={2.25} aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="font-bold">Vehicle reserved for you</p>
                <p className="text-sm text-asphalt-soft">Pay before {expiresAt ? formatTime(expiresAt) : "the timer ends"} or the slot is released.</p>
            </div>
            <p className="tabular ml-auto text-[32px] font-extrabold leading-none">{remaining}</p>
        </div>
    );
}

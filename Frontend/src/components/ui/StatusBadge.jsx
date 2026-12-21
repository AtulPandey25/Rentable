// One place that turns API statuses into words people understand.

const STATUS = {
    // Bookings
    PENDING_PAYMENT: { label: "Awaiting payment", tone: "plate" },
    BOOKED: { label: "Confirmed", tone: "go" },
    OUT_FOR_DELIVERY: { label: "On the way", tone: "info" },
    DELIVERED: { label: "In use", tone: "dark" },
    RETURN_REQUESTED: { label: "Return requested", tone: "plate" },
    OUT_FOR_COLLECTION: { label: "Being collected", tone: "info" },
    RETURNED: { label: "Completed", tone: "muted" },
    CANCELLED: { label: "Cancelled", tone: "stop" },
    EXPIRED: { label: "Expired", tone: "muted" },
    // Payments and refunds
    CAPTURED: { label: "Paid", tone: "go" },
    CREATED: { label: "Not paid", tone: "muted" },
    REFUNDED: { label: "Refunded", tone: "muted" },
    PARTIALLY_REFUNDED: { label: "Partly refunded", tone: "muted" },
    PENDING: { label: "Refund on its way", tone: "plate" },
    PROCESSED: { label: "Refunded", tone: "go" },
    FAILED: { label: "Refund failed", tone: "stop" },
    // Vehicles and agencies
    ACTIVE: { label: "Active", tone: "go" },
    INACTIVE: { label: "Hidden", tone: "muted" },
    BLOCKED: { label: "Blocked", tone: "stop" },
    SUSPENDED: { label: "Suspended", tone: "stop" },
};

const TONES = {
    plate: "bg-plate text-asphalt",
    go: "bg-go-soft text-go",
    info: "bg-info-soft text-info",
    dark: "bg-asphalt text-paper",
    muted: "bg-kerb-soft text-muted",
    stop: "bg-stop-soft text-stop",
};

export default function StatusBadge({ status, label, className = "" }) {
    const s = STATUS[status] ?? { label: status, tone: "muted" };
    return (
        <span className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold ${TONES[s.tone]} ${className}`}>
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {label ?? s.label}
        </span>
    );
}

export function OverdueBadge() {
    return (
        <span className="inline-flex h-7 items-center rounded-full border-2 border-stop px-3 text-[13px] font-semibold text-stop">
            Overdue
        </span>
    );
}

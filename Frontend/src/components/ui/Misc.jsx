import { Link } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";

// ===== Panel: the bordered surface used for grouped content =====
const PANEL_TONES = {
    plain: "border-2 border-kerb bg-paper",
    yellow: "border-2 border-asphalt bg-plate",
    soft: "bg-plate-soft",
    dark: "bg-asphalt text-paper",
};

export function Panel({ tone = "plain", className = "", as: Tag = "section", children, ...rest }) {
    return (
        <Tag className={`rounded-panel ${PANEL_TONES[tone]} ${className}`} {...rest}>
            {children}
        </Tag>
    );
}

// ===== Page header: title, optional description, back link and actions =====
export function PageHeader({ title, description, back, actions, children }) {
    return (
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {back && (
                    <Link to={back.to} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-asphalt">
                        <ArrowLeft size={16} strokeWidth={2.25} aria-hidden="true" />
                        {back.label}
                    </Link>
                )}
                <h1 className="text-[32px] font-extrabold sm:text-[40px]">{title}</h1>
                {description && <p className="mt-2 max-w-[60ch] text-[17px] text-muted">{description}</p>}
                {children}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
        </header>
    );
}

// ===== Tabs: a row of links; `active` marks the current one =====
export function Tabs({ items, active, className = "" }) {
    return (
        <nav className={`-mx-1 flex gap-1 overflow-x-auto pb-1 ${className}`} aria-label="Filter">
            {items.map((item) => {
                const isActive = item.value === active;
                return (
                    <Link
                        key={item.value}
                        to={item.to}
                        aria-current={isActive ? "page" : undefined}
                        className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors ${isActive ? "bg-asphalt text-paper" : "text-asphalt hover:bg-kerb-soft"}`}
                    >
                        {item.label}
                        {item.count !== undefined && (
                            <span className={`tabular rounded-full px-1.5 text-xs ${isActive ? "bg-plate text-asphalt" : "bg-kerb-soft text-muted"}`}>{item.count}</span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}

// ===== Empty state: an invitation to act, not a mood =====
export function EmptyState({ icon: Icon, title, text, action }) {
    return (
        <div className="flex flex-col items-start gap-3 rounded-panel border-2 border-dashed border-kerb p-8 sm:p-10">
            {Icon && (
                <span className="flex size-12 items-center justify-center rounded-full bg-plate">
                    <Icon size={22} strokeWidth={2.25} aria-hidden="true" />
                </span>
            )}
            <h2 className="text-xl font-bold">{title}</h2>
            {text && <p className="max-w-[52ch] text-muted">{text}</p>}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}

// ===== Pagination =====
export function Pagination({ page, totalPages, total, label = "results" }) {
    return (
        <div className="mt-6 flex items-center justify-between gap-4 text-sm">
            <p className="text-muted">
                Page <span className="tabular font-semibold text-asphalt">{page}</span> of <span className="tabular">{totalPages}</span>
                <span className="hidden sm:inline">, {total} {label}</span>
            </p>
            <div className="flex gap-2">
                <button type="button" disabled={page <= 1} className="flex size-10 items-center justify-center rounded-full border-2 border-kerb hover:border-asphalt disabled:opacity-40" aria-label="Previous page">
                    <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" disabled={page >= totalPages} className="flex size-10 items-center justify-center rounded-full border-2 border-kerb hover:border-asphalt disabled:opacity-40" aria-label="Next page">
                    <ChevronRight size={18} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

// ===== Notice: inline message (info / success / warning / error) =====
const NOTICE_TONES = {
    info: "bg-info-soft text-info",
    success: "bg-go-soft text-go",
    warning: "bg-plate-soft text-asphalt",
    error: "bg-stop-soft text-stop",
};

export function Notice({ tone = "info", icon: Icon, title, children, className = "" }) {
    return (
        <div role={tone === "error" ? "alert" : "status"} className={`flex gap-3 rounded-field p-4 ${NOTICE_TONES[tone]} ${className}`}>
            {Icon && <Icon size={20} strokeWidth={2.25} className="mt-0.5 shrink-0" aria-hidden="true" />}
            <div className="text-[15px]">
                {title && <p className="font-semibold">{title}</p>}
                {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
            </div>
        </div>
    );
}

// ===== Definition list row: label on the left, value on the right =====
export function InfoRow({ label, children }) {
    return (
        <div className="flex items-start justify-between gap-6 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium">{children}</dd>
        </div>
    );
}

// ===== Dialog: render with open={true} to show. Wire open/close yourself. =====
export function Dialog({ open = false, title, children, footer }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-asphalt/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <div className="w-full max-w-md rounded-panel border-2 border-asphalt bg-paper p-6">
                <h2 id="dialog-title" className="text-2xl font-bold">{title}</h2>
                <div className="mt-3 text-muted">{children}</div>
                {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
            </div>
        </div>
    );
}

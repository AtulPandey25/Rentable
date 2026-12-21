// Pure display helpers. All amounts from the API are integer paise; all dates are ISO strings (UTC).

const IST = "Asia/Kolkata";

export const rupees = (paise, { decimals = false } = {}) =>
    "₹" + (paise / 100).toLocaleString("en-IN", {
        minimumFractionDigits: decimals ? 2 : 0,
        maximumFractionDigits: decimals ? 2 : 0,
    });

export const formatDate = (iso) =>
    new Intl.DateTimeFormat("en-IN", { timeZone: IST, weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));

// "August 2026", for "member since" style dates
export const formatMonthYear = (iso) =>
    new Intl.DateTimeFormat("en-IN", { timeZone: IST, month: "long", year: "numeric" }).format(new Date(iso));

export const formatTime = (iso) =>
    new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit" }).format(new Date(iso));

export const formatDateTime = (iso) => `${formatDate(iso)}, ${formatTime(iso)}`;

export const formatHours = (hours) => {
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
    const days = Math.floor(hours / 24);
    const rest = hours % 24;
    return `${days} day${days === 1 ? "" : "s"}${rest ? ` ${rest} h` : ""}`;
};

export const formatKm = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

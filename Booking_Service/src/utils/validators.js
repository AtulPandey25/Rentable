// Helpers shared by more than one controller.

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isValidUuid = (id) => typeof id === "string" && UUID_PATTERN.test(id);

// Prisma error codes
export const isNotFound = (error) => error?.code === "P2025";       // record to update/delete not found
export const isUniqueViolation = (error) => error?.code === "P2002"; // @unique constraint hit


// Indian mobile number → "+91XXXXXXXXXX" (E.164), or null if invalid.
// Accepts "9876543210", "+91 98765 43210", "098765-43210", "919876543210".
export const parseIndianMobile = (value) => {
    if (typeof value !== "string") return null;
    let digits = value.replace(/[\s-]/g, "");
    if (digits.startsWith("+91")) digits = digits.slice(3);
    else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
};

// Postgres exclusion-constraint violation (23P01), e.g. Booking_no_overlap.
// Exact Prisma 7 + Neon adapter error shape not confirmed yet: log the error once
// while testing, then keep only the check that matches.
export const isExclusionViolation = (error) => {
    const cause = error?.meta?.driverAdapterError?.cause;
    return cause?.originalCode === "23P01"
        || error?.code === "23P01"
        || String(error?.message ?? "").includes("Booking_no_overlap");
};
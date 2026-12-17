// Helpers shared by more than one controller.

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isValidUuid = (id) => typeof id === "string" && UUID_PATTERN.test(id);

// Prisma error codes
export const isUniqueViolation = (error) => error?.code === "P2002"; // @unique constraint hit

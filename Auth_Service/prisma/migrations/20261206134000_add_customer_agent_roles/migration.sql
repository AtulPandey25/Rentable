-- Replace USER with CUSTOMER while retaining existing accounts and ADMIN roles.
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;

CREATE TYPE "UserRole_new" AS ENUM ('CUSTOMER', 'AGENT', 'ADMIN');

ALTER TABLE "User"
    ALTER COLUMN "role" TYPE "UserRole_new"
    USING (
        CASE "role"::text
            WHEN 'USER' THEN 'CUSTOMER'
            ELSE "role"::text
        END
    )::"UserRole_new";

ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";

ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'CUSTOMER';
ALTER TABLE "User"
    ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;

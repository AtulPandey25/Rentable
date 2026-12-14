-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING_PAYMENT', 'BOOKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'OUT_FOR_COLLECTION', 'RETURNED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "Fulfilment" AS ENUM ('PICKUP', 'DELIVERY');

-- CreateTable
CREATE TABLE "Booking" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "agencyId" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "agencyName" TEXT NOT NULL,
    "vehicleType" TEXT NOT NULL,
    "vehicleBrand" TEXT NOT NULL,
    "vehicleModel" TEXT NOT NULL,
    "vehicleRegistration" TEXT NOT NULL,
    "startAt" TIMESTAMPTZ(3) NOT NULL,
    "endAt" TIMESTAMPTZ(3) NOT NULL,
    "billedHours" INTEGER NOT NULL,
    "priceBreakdown" JSONB NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "deliveryFee" INTEGER NOT NULL DEFAULT 0,
    "totalAmount" INTEGER NOT NULL,
    "fulfilment" "Fulfilment" NOT NULL,
    "deliveryAddress" TEXT,
    "deliveryLatitude" DOUBLE PRECISION,
    "deliveryLongitude" DOUBLE PRECISION,
    "deliveryNote" TEXT,
    "deliveryAgentId" UUID,
    "collectionAgentId" UUID,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "holdExpiresAt" TIMESTAMPTZ(3),
    "bookedAt" TIMESTAMPTZ(3),
    "outForDeliveryAt" TIMESTAMPTZ(3),
    "deliveredAt" TIMESTAMPTZ(3),
    "deliveredBy" UUID,
    "outForCollectionAt" TIMESTAMPTZ(3),
    "returnedAt" TIMESTAMPTZ(3),
    "returnedBy" UUID,
    "cancelledAt" TIMESTAMPTZ(3),
    "cancelledBy" UUID,
    "cancelReason" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Booking_customerId_startAt_idx" ON "Booking"("customerId", "startAt");

-- CreateIndex
CREATE INDEX "Booking_agencyId_startAt_idx" ON "Booking"("agencyId", "startAt");

-- CreateIndex
CREATE INDEX "Booking_vehicleId_startAt_idx" ON "Booking"("vehicleId", "startAt");

-- CreateIndex
CREATE INDEX "Booking_status_holdExpiresAt_idx" ON "Booking"("status", "holdExpiresAt");

-- CreateIndex
CREATE INDEX "Booking_deliveryAgentId_startAt_idx" ON "Booking"("deliveryAgentId", "startAt");

-- CreateIndex
CREATE INDEX "Booking_collectionAgentId_endAt_idx" ON "Booking"("collectionAgentId", "endAt");

-- ===== Hand-written: rules Prisma's schema language can't express =====

-- btree_gist lets a GiST index mix "=" on a UUID with "&&" (overlap) on a range.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- No double-booking: two bookings of the same vehicle that still hold it can never overlap.
-- '[)' = start included, end excluded, so 9-11 and 11-13 don't clash.
-- RETURNED / CANCELLED / EXPIRED no longer hold the vehicle, so they're left out.
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_no_overlap"
    EXCLUDE USING gist (
        "vehicleId" WITH =,
        tstzrange("startAt", "endAt", '[)') WITH &&
    )
    WHERE ("status" IN ('PENDING_PAYMENT', 'BOOKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'OUT_FOR_COLLECTION'));

ALTER TABLE "Booking"
    ADD CONSTRAINT "Booking_period_valid" CHECK ("endAt" > "startAt"),
    ADD CONSTRAINT "Booking_billedHours_positive" CHECK ("billedHours" > 0),
    ADD CONSTRAINT "Booking_amounts_valid" CHECK (
        "subtotal" > 0 AND "deliveryFee" >= 0 AND "totalAmount" = "subtotal" + "deliveryFee"
    ),
    -- Doorstep bookings must say where to go; pickup bookings carry no delivery data.
    ADD CONSTRAINT "Booking_delivery_fields" CHECK (
        ("fulfilment" = 'DELIVERY'
            AND "deliveryAddress" IS NOT NULL
            AND "deliveryLatitude" BETWEEN -90 AND 90
            AND "deliveryLongitude" BETWEEN -180 AND 180)
        OR
        ("fulfilment" = 'PICKUP'
            AND "deliveryAddress" IS NULL AND "deliveryLatitude" IS NULL AND "deliveryLongitude" IS NULL
            AND "deliveryNote" IS NULL AND "deliveryFee" = 0
            AND "deliveryAgentId" IS NULL AND "collectionAgentId" IS NULL)
    ),
    -- Pickup bookings never go out for delivery or collection.
    ADD CONSTRAINT "Booking_pickup_statuses" CHECK (
        "fulfilment" = 'DELIVERY' OR "status" NOT IN ('OUT_FOR_DELIVERY', 'OUT_FOR_COLLECTION')
    ),
    -- An unpaid hold must have a deadline, or the expiry job could never release it.
    ADD CONSTRAINT "Booking_hold_has_deadline" CHECK (
        "status" <> 'PENDING_PAYMENT' OR "holdExpiresAt" IS NOT NULL
    );

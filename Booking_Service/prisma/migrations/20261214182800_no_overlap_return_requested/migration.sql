-- A RETURN_REQUESTED booking still has the vehicle with the customer, so it must keep blocking the slot.
-- Separate migration: Postgres can't use an enum value in the same transaction that added it.
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_no_overlap";

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_no_overlap"
    EXCLUDE USING gist (
        "vehicleId" WITH =,
        tstzrange("startAt", "endAt", '[)') WITH &&
    )
    WHERE ("status" IN ('PENDING_PAYMENT', 'BOOKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURN_REQUESTED', 'OUT_FOR_COLLECTION'));

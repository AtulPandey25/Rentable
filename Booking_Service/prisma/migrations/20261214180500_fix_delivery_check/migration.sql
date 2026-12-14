-- Fix: "deliveryLatitude" BETWEEN -90 AND 90 is NULL (not false) when the value is missing,
-- and a CHECK treats NULL as passing, so a DELIVERY booking without coordinates got through.
-- IS NOT NULL makes the rule strict.
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_delivery_fields";

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_delivery_fields" CHECK (
    ("fulfilment" = 'DELIVERY'
        AND "deliveryAddress" IS NOT NULL
        AND "deliveryLatitude" IS NOT NULL AND "deliveryLatitude" BETWEEN -90 AND 90
        AND "deliveryLongitude" IS NOT NULL AND "deliveryLongitude" BETWEEN -180 AND 180)
    OR
    ("fulfilment" = 'PICKUP'
        AND "deliveryAddress" IS NULL AND "deliveryLatitude" IS NULL AND "deliveryLongitude" IS NULL
        AND "deliveryNote" IS NULL AND "deliveryFee" = 0
        AND "deliveryAgentId" IS NULL AND "collectionAgentId" IS NULL)
);

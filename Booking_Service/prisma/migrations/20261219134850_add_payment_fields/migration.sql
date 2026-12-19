
-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "holdExtendedAt" TIMESTAMPTZ(3),
ADD COLUMN     "paymentId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "Booking_paymentId_key" ON "Booking"("paymentId");


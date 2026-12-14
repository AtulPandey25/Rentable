-- AlterEnum
ALTER TYPE "BookingStatus" ADD VALUE 'RETURN_REQUESTED';

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "returnRequestedAt" TIMESTAMPTZ(3);

-- CreateIndex
CREATE INDEX "Booking_status_endAt_idx" ON "Booking"("status", "endAt");

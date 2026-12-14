-- AlterTable
ALTER TABLE "Agency" ADD COLUMN     "imagePublicId" TEXT,
ADD COLUMN     "imageUrl" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Agency_imagePublicId_key" ON "Agency"("imagePublicId");

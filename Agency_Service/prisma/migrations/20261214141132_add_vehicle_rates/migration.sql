-- AlterTable
ALTER TABLE "Vehicle" ADD COLUMN     "hourlyRate" INTEGER,
ADD COLUMN     "monthlyRate" INTEGER,
ADD COLUMN     "weeklyRate" INTEGER;

-- Every rate that is offered must be positive (NULL = duration not offered)
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_hourlyRate_positive" CHECK ("hourlyRate" IS NULL OR "hourlyRate" > 0),
ADD CONSTRAINT "Vehicle_dailyRate_positive" CHECK ("dailyRate" > 0),
ADD CONSTRAINT "Vehicle_weeklyRate_positive" CHECK ("weeklyRate" IS NULL OR "weeklyRate" > 0),
ADD CONSTRAINT "Vehicle_monthlyRate_positive" CHECK ("monthlyRate" IS NULL OR "monthlyRate" > 0);

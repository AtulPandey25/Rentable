-- Enable PostGIS (geography types, ST_* functions, GIST support for points)
CREATE EXTENSION IF NOT EXISTS postgis;

-- AlterTable
ALTER TABLE "Agency" ADD COLUMN     "address" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION;

-- Valid coordinate ranges are enforced by the database as well as by the API
ALTER TABLE "Agency" ADD CONSTRAINT "Agency_latitude_range" CHECK ("latitude" BETWEEN -90 AND 90),
ADD CONSTRAINT "Agency_longitude_range" CHECK ("longitude" BETWEEN -180 AND 180);

-- location is computed by Postgres from longitude/latitude (note: ST_MakePoint takes LONGITUDE first).
-- NULL when either coordinate is NULL. The app never writes it directly.
ALTER TABLE "Agency" ADD COLUMN "location" geography(Point, 4326)
GENERATED ALWAYS AS (
    CASE
        WHEN "latitude" IS NULL OR "longitude" IS NULL THEN NULL
        ELSE ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)::geography
    END
) STORED;

-- CreateIndex
CREATE INDEX "Agency_location_idx" ON "Agency" USING GIST ("location");

ALTER TABLE "Workspace"
  ADD COLUMN "areaSquareMeters" INTEGER,
  ADD COLUMN "hourlyRateMinorUnits" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "currencyCode" CHAR(3) NOT NULL DEFAULT 'ZAR';

ALTER TABLE "Workspace"
  ADD CONSTRAINT "Workspace_areaSquareMeters_positive"
    CHECK ("areaSquareMeters" IS NULL OR "areaSquareMeters" > 0),
  ADD CONSTRAINT "Workspace_hourlyRate_nonnegative"
    CHECK ("hourlyRateMinorUnits" >= 0);

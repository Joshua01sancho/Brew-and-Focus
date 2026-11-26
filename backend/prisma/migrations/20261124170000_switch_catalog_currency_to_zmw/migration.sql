-- Re-denominate the development catalog and workspace rates in Zambian Kwacha.
-- Order and payment records remain unchanged so historical transactions keep their recorded currency.
UPDATE "Product"
SET "currencyCode" = 'ZMW'
WHERE "currencyCode" = 'ZAR';

UPDATE "Workspace"
SET "currencyCode" = 'ZMW'
WHERE "currencyCode" = 'ZAR';

ALTER TABLE "Workspace"
ALTER COLUMN "currencyCode" SET DEFAULT 'ZMW';

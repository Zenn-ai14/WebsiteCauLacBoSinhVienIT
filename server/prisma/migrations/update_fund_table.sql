-- Migration to update Fund table structure
-- This will preserve existing data while updating the schema

-- First, add new columns if they don't exist
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "type" TEXT;
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "amount" DOUBLE PRECISION;
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "date" TIMESTAMP(3);
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "createdBy" INTEGER;
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3);
ALTER TABLE "Fund" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3);

-- Set default values for existing records if any
UPDATE "Fund" SET 
  "type" = 'in',
  "amount" = 0,
  "description" = '',
  "date" = CURRENT_TIMESTAMP,
  "createdAt" = CURRENT_TIMESTAMP,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "type" IS NULL;

-- Set NOT NULL constraints after updating existing data
ALTER TABLE "Fund" ALTER COLUMN "type" SET NOT NULL;
ALTER TABLE "Fund" ALTER COLUMN "amount" SET NOT NULL;
ALTER TABLE "Fund" ALTER COLUMN "description" SET NOT NULL;
ALTER TABLE "Fund" ALTER COLUMN "date" SET NOT NULL;
ALTER TABLE "Fund" ALTER COLUMN "createdAt" SET NOT NULL;
ALTER TABLE "Fund" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Set default values
ALTER TABLE "Fund" ALTER COLUMN "date" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Fund" ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Fund" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;

-- Add foreign key constraint if User table exists
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'User') THEN
        ALTER TABLE "Fund" ADD CONSTRAINT "Fund_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

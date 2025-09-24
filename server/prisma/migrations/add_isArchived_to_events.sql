-- Add isArchived field to Event table
ALTER TABLE "Event" ADD COLUMN "isArchived" BOOLEAN NOT NULL DEFAULT false;

-- Update existing completed events (optional - comment this line if you don't want to auto-archive existing completed events)
-- UPDATE "Event" SET "isArchived" = false WHERE "status" = 'completed';

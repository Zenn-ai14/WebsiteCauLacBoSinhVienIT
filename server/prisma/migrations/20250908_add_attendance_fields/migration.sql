-- AlterTable
ALTER TABLE "Attendance" ADD COLUMN "email" TEXT;
ALTER TABLE "Attendance" ADD COLUMN "userId" INTEGER;

-- Make memberId optional
ALTER TABLE "Attendance" ALTER COLUMN "memberId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "ComplaintUpdate" ADD COLUMN     "adminId" INTEGER;

-- CreateIndex
CREATE INDEX "ComplaintUpdate_adminId_idx" ON "ComplaintUpdate"("adminId");

-- AddForeignKey
ALTER TABLE "ComplaintUpdate" ADD CONSTRAINT "ComplaintUpdate_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

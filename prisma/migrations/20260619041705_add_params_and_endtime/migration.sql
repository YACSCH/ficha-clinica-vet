/*
  Warnings:

  - Added the required column `endTime` to the `Appointment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "endTime" TEXT NOT NULL DEFAULT '00:00';
UPDATE "Appointment" SET "endTime" = TO_CHAR(
  (CAST("time" AS TIME) + INTERVAL '30 minutes')::TIME,
  'HH24:MI'
);
ALTER TABLE "Appointment" ALTER COLUMN "endTime" DROP DEFAULT;

-- CreateTable
CREATE TABLE "Param" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "Param_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Param_key_key" ON "Param"("key");

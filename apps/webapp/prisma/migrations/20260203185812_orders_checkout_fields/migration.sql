/*
  Warnings:

  - Added the required column `addressHouse` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `addressStreet` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryDate` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliverySlot` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "addressApartment" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "addressBuilding" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "addressEntrance" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "addressFloor" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "addressHouse" TEXT NOT NULL,
ADD COLUMN     "addressStreet" TEXT NOT NULL,
ADD COLUMN     "asap" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "comment" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "deliveryDate" TEXT NOT NULL,
ADD COLUMN     "deliverySlot" TEXT NOT NULL,
ADD COLUMN     "paymentId" TEXT,
ADD COLUMN     "paymentStatus" TEXT,
ADD COLUMN     "recipientIsOther" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "recipientName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "recipientPhone" TEXT NOT NULL DEFAULT '';

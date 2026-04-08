/*
  Warnings:

  - A unique constraint covering the columns `[acceptedBidId]` on the table `auction` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `auction` ADD COLUMN `acceptedBidId` INTEGER NULL,
    MODIFY `startPrice` DOUBLE NULL DEFAULT 0,
    MODIFY `currentPrice` DOUBLE NULL DEFAULT 0,
    MODIFY `endTime` DATETIME(3) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `auction_acceptedBidId_key` ON `auction`(`acceptedBidId`);

-- AddForeignKey
ALTER TABLE `auction` ADD CONSTRAINT `auction_acceptedBidId_fkey` FOREIGN KEY (`acceptedBidId`) REFERENCES `bid`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

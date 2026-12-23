-- AlterTable
ALTER TABLE `vehicle` ADD COLUMN `discontinuedAt` DATETIME(3) NULL,
    ADD COLUMN `expectedPrice` DECIMAL(12, 2) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'available';

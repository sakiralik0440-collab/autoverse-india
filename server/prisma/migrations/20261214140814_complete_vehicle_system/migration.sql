-- AlterTable
ALTER TABLE `vehicleimage` ADD COLUMN `sortOrder` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `viewAngle` INTEGER NULL;

-- AlterTable
ALTER TABLE `vehiclespecification` ADD COLUMN `clutch` VARCHAR(191) NULL,
    ADD COLUMN `emissionStandard` VARCHAR(191) NULL,
    ADD COLUMN `engineType` VARCHAR(191) NULL,
    ADD COLUMN `frontSuspension` VARCHAR(191) NULL,
    ADD COLUMN `fuelType` VARCHAR(191) NULL,
    ADD COLUMN `gearbox` VARCHAR(191) NULL,
    ADD COLUMN `height` VARCHAR(191) NULL,
    ADD COLUMN `length` VARCHAR(191) NULL,
    ADD COLUMN `maxSpeed` VARCHAR(191) NULL,
    ADD COLUMN `numberOfCylinders` INTEGER NULL,
    ADD COLUMN `rearSuspension` VARCHAR(191) NULL,
    ADD COLUMN `seatCapacity` INTEGER NULL,
    ADD COLUMN `transmissionType` VARCHAR(191) NULL,
    ADD COLUMN `wheelbase` VARCHAR(191) NULL,
    ADD COLUMN `width` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `VehicleVariant` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `price` DECIMAL(12, 2) NULL,
    `description` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `VehicleVariant_vehicleId_idx`(`vehicleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleColor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `colorCode` VARCHAR(191) NULL,
    `imageUrl` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `VehicleColor_vehicleId_idx`(`vehicleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleFeature` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `VehicleFeature_vehicleId_idx`(`vehicleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleCityPrice` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NULL,
    `exShowroom` DECIMAL(12, 2) NULL,
    `rtoCharges` DECIMAL(12, 2) NULL,
    `insurance` DECIMAL(12, 2) NULL,
    `onRoadPrice` DECIMAL(12, 2) NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `VehicleCityPrice_vehicleId_idx`(`vehicleId`),
    INDEX `VehicleCityPrice_city_idx`(`city`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleProsCons` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `VehicleProsCons_vehicleId_idx`(`vehicleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Vehicle_status_idx` ON `Vehicle`(`status`);

-- CreateIndex
CREATE INDEX `VehicleImage_vehicleId_sortOrder_idx` ON `VehicleImage`(`vehicleId`, `sortOrder`);

-- AddForeignKey
ALTER TABLE `VehicleVariant` ADD CONSTRAINT `VehicleVariant_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleColor` ADD CONSTRAINT `VehicleColor_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleFeature` ADD CONSTRAINT `VehicleFeature_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleCityPrice` ADD CONSTRAINT `VehicleCityPrice_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleProsCons` ADD CONSTRAINT `VehicleProsCons_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

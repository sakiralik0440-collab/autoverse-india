-- CreateTable
CREATE TABLE `VehicleSpecification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `engineCapacity` VARCHAR(191) NULL,
    `maxPower` VARCHAR(191) NULL,
    `maxTorque` VARCHAR(191) NULL,
    `mileage` VARCHAR(191) NULL,
    `fuelTank` VARCHAR(191) NULL,
    `coolingSystem` VARCHAR(191) NULL,
    `frontBrake` VARCHAR(191) NULL,
    `rearBrake` VARCHAR(191) NULL,
    `abs` VARCHAR(191) NULL,
    `frontTyre` VARCHAR(191) NULL,
    `rearTyre` VARCHAR(191) NULL,
    `kerbWeight` VARCHAR(191) NULL,
    `seatHeight` VARCHAR(191) NULL,
    `groundClearance` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `VehicleSpecification_vehicleId_key`(`vehicleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `VehicleSpecification` ADD CONSTRAINT `VehicleSpecification_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

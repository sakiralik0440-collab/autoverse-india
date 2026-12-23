import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Standard Edition",
    description: "Suzuki Access 125 Standard Edition",
    frontBrake: "Drum",
    abs: "CBS"
  },
  {
    name: "Special Edition",
    description: "Suzuki Access 125 Special Edition",
    frontBrake: "Disc",
    abs: "CBS"
  },
  {
    name: "Ride Connect Edition",
    description: "Suzuki Access 125 Ride Connect Edition",
    frontBrake: "Disc",
    abs: "CBS"
  },
  {
    name: "Ride Connect ABS Edition",
    description: "Suzuki Access 125 Ride Connect ABS Edition",
    frontBrake: "Disc",
    abs: "Single Channel ABS"
  },
  {
    name: "Ride Connect TFT ABS Edition",
    description: "Suzuki Access 125 Ride Connect TFT ABS Edition",
    frontBrake: "Disc",
    abs: "Single Channel ABS"
  }
];

const commonSpecifications = {
  engineCapacity: "124 cc",
  engineType: "4-Stroke, Single Cylinder, Air Cooled, SOHC, 2-Valve",
  numberOfCylinders: 1,
  maxPower: "6.2 kW @ 6500 rpm",
  maxTorque: "10.2 Nm @ 5000 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  fuelType: "Petrol",
  fuelTank: "5.3 L",
  rearBrake: "Drum",
  frontSuspension: "Telescopic",
  rearSuspension: "Swing Arm",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/100-10 Tubeless",
  length: "1835 mm",
  width: "680 mm (Standard), 690 mm (other editions)",
  height: "1155 mm",
  wheelbase: "1260 mm",
  groundClearance: "160 mm",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Access 125",
      category: "scooter",
      brand: {
        name: { contains: "Suzuki" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Suzuki Access 125 not found!");
  }

  console.log("Suzuki Access 125 Vehicle ID:", vehicle.id);

  let added = 0;
  let updated = 0;

  for (const item of variants) {
    let variant = await prisma.vehicleVariant.findFirst({
      where: {
        vehicleId: vehicle.id,
        name: item.name
      }
    });

    if (variant) {
      variant = await prisma.vehicleVariant.update({
        where: { id: variant.id },
        data: {
          description: item.description
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: item.description
        }
      });
      added++;
    }

    const {
      name,
      description,
      ...variantSpecifications
    } = item;

    const specifications = {
      ...commonSpecifications,
      ...variantSpecifications
    };

    await prisma.vehicleVariantSpecification.upsert({
      where: {
        variantId: variant.id
      },
      update: specifications,
      create: {
        variantId: variant.id,
        ...specifications
      }
    });
  }

  console.log("========== SUZUKI ACCESS 125 ==========");
  console.log("Total variants:", variants.length);
  console.log("Added:", added);
  console.log("Updated:", updated);
  console.log("Specifications saved successfully!");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
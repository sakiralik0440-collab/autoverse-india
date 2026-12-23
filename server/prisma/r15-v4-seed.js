import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "R15 V4 Standard Without Quickshifter",
    description: "Yamaha R15 V4 standard variant without quickshifter"
  },
  {
    name: "R15 V4 Standard With Quickshifter",
    description: "Yamaha R15 V4 standard variant with up-shift quickshifter"
  },
  {
    name: "R15M",
    description: "Yamaha R15M premium variant with TFT display and quickshifter"
  }
];

const commonSpecifications = {
  engineCapacity: "155 cc",
  engineType: "Liquid Cooled, 4-Stroke, SOHC, 4-Valve",
  numberOfCylinders: 1,
  maxPower: "13.5 kW (18.4 PS) @ 10000 rpm",
  maxTorque: "14.2 Nm @ 7500 rpm",
  coolingSystem: "Liquid Cooled",
  transmissionType: "6-Speed Constant Mesh",
  clutch: "Wet, Multiple Disc Assist and Slipper Clutch",
  fuelType: "Petrol",
  fuelTank: "11 L",
  frontBrake: "282 mm Disc",
  rearBrake: "220 mm Disc",
  abs: "Dual Channel ABS",
  frontSuspension: "37 mm Upside Down Telescopic Fork",
  rearSuspension: "Linked-Type Monocross Suspension",
  frontTyre: "100/80-17 Tubeless",
  rearTyre: "140/70R17 Radial Tubeless",
  length: "1990 mm",
  width: "725 mm",
  height: "1135 mm",
  wheelbase: "1325 mm",
  seatHeight: "815 mm",
  groundClearance: "170 mm",
  kerbWeight: "141 kg",
  seatCapacity: 2,
  emissionStandard: "OBD2B"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "R15 V4",
      category: "bike",
      brand: {
        name: { contains: "Yamaha" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Yamaha R15 V4 not found!");
  }

  console.log("Yamaha R15 V4 Vehicle ID:", vehicle.id);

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

    await prisma.vehicleVariantSpecification.upsert({
      where: {
        variantId: variant.id
      },
      update: commonSpecifications,
      create: {
        variantId: variant.id,
        ...commonSpecifications
      }
    });
  }

  console.log("========== YAMAHA R15 V4 IMPORT ==========");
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
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Standard",
    description: "Yamaha MT-15 V2 Standard variant"
  },
  {
    name: "Standard SPL",
    description: "Yamaha MT-15 V2 Standard Special variant"
  },
  {
    name: "DLX TFT",
    description: "Yamaha MT-15 V2 Deluxe TFT variant"
  }
];

const specifications = {
  engineCapacity: "155 cc",
  engineType: "Liquid Cooled, 4-Stroke, SOHC, 4-Valve",
  numberOfCylinders: 1,
  maxPower: "13.5 kW (18.4 PS) @ 10000 rpm",
  maxTorque: "14.1 Nm @ 7500 rpm",
  coolingSystem: "Liquid Cooled",
  transmissionType: "6-Speed Constant Mesh",
  clutch: "Wet, Multiple Disc Assist and Slipper Clutch",
  fuelType: "Petrol",
  fuelTank: "10 L",
  frontBrake: "282 mm Disc",
  rearBrake: "220 mm Disc",
  abs: "Dual Channel ABS",
  frontSuspension: "Upside Down Telescopic Fork",
  rearSuspension: "Linked-Type Monocross",
  frontTyre: "100/80-17 Tubeless",
  rearTyre: "140/70R-17 Radial Tubeless",
  length: "2015 mm",
  width: "800 mm",
  height: "1070 mm",
  wheelbase: "1325 mm",
  seatHeight: "810 mm",
  groundClearance: "170 mm",
  kerbWeight: "141 kg",
  seatCapacity: 2,
  emissionStandard: "BS6"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "MT-15 V2",
      category: "bike",
      brand: {
        name: { contains: "Yamaha" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Yamaha MT-15 V2 not found!");
  }

  console.log("Yamaha MT-15 V2 Vehicle ID:", vehicle.id);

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
      update: specifications,
      create: {
        variantId: variant.id,
        ...specifications
      }
    });
  }

  console.log("========== MT-15 V2 IMPORT ==========");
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
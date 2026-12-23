import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Disc",
    description: "TVS NTORQ 125 Disc variant",
    maxPower: "9.5 PS @ 7000 rpm",
    maxTorque: "10.6 Nm @ 5500 rpm"
  },
  {
    name: "Race Edition",
    description: "TVS NTORQ 125 Race Edition",
    maxPower: "9.5 PS @ 7000 rpm",
    maxTorque: "10.6 Nm @ 5500 rpm"
  },
  {
    name: "Super Squad Edition",
    description: "TVS NTORQ 125 Super Squad Edition",
    maxPower: "9.5 PS @ 7000 rpm",
    maxTorque: "10.6 Nm @ 5500 rpm"
  },
  {
    name: "Race XP",
    description: "TVS NTORQ 125 Race XP with Street and Race modes",
    maxPower: "10.2 PS @ 7000 rpm",
    maxTorque: "11.5 Nm @ 5500 rpm"
  },
  {
    name: "XT",
    description: "TVS NTORQ 125 XT premium variant",
    maxPower: "9.5 PS @ 7000 rpm",
    maxTorque: "10.6 Nm @ 5500 rpm"
  }
];

const commonSpecifications = {
  engineCapacity: "124.8 cc",
  engineType: "Single Cylinder, 4-Stroke, SI, Air Cooled, Fuel Injected, 3-Valve",
  numberOfCylinders: 1,
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  clutch: "Automatic Centrifugal Clutch",
  fuelType: "Petrol",
  fuelTank: "5.8 L",
  frontBrake: "220 mm Disc",
  rearBrake: "130 mm Drum",
  abs: "Synchronized Braking Technology (SBT)",
  frontSuspension: "Telescopic Suspension with Hydraulic Dampers",
  rearSuspension: "Coil Spring with Hydraulic Dampers",
  frontTyre: "100/80-12 Tubeless",
  rearTyre: "110/80-12 Tubeless",
  length: "1861 mm",
  width: "710 mm",
  height: "1164 mm",
  wheelbase: "1285 mm",
  groundClearance: "155 mm",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Ntorq 125",
      category: "scooter",
      brand: {
        name: { contains: "TVS" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("TVS Ntorq 125 not found!");
  }

  console.log("TVS Ntorq 125 Vehicle ID:", vehicle.id);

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

  console.log("========== TVS NTORQ 125 IMPORT ==========");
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
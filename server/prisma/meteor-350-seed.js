import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  { name: "Fireball" },
  { name: "Stellar" },
  { name: "Aurora" },
  { name: "Supernova" }
];

const commonSpecifications = {
  engineCapacity: "349.34 cc",
  engineType: "Single Cylinder, 4-Stroke, Air-Oil Cooled",
  numberOfCylinders: 1,
  maxPower: "20.2 BHP (14.87 kW) @ 6100 rpm",
  maxTorque: "27 Nm @ 4000 rpm",
  coolingSystem: "Air-Oil Cooled",
  transmissionType: "5-Speed Constant Mesh",
  clutch: "Wet Multi-Plate",
  fuelType: "Petrol",
  fuelTank: "15 L",
  frontBrake: "300 mm Disc",
  rearBrake: "270 mm Disc",
  abs: "Dual Channel ABS",
  frontSuspension: "Telescopic 41 mm Forks",
  rearSuspension: "Twin Tube Emulsion Shock Absorbers, 6-Step Adjustable",
  frontTyre: "100/90-19 Tubeless",
  rearTyre: "140/70-17 Tubeless",
  length: "2140 mm",
  width: "845 mm",
  height: "1140 mm",
  wheelbase: "1400 mm",
  seatHeight: "765 mm",
  groundClearance: "170 mm",
  kerbWeight: "191 kg",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Meteor 350",
      category: "bike",
      brand: {
        name: { contains: "Royal Enfield" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Royal Enfield Meteor 350 not found!");
  }

  console.log("Meteor 350 Vehicle ID:", vehicle.id);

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
          description: `Royal Enfield Meteor 350 - ${item.name}`
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: `Royal Enfield Meteor 350 - ${item.name}`
        }
      });
      added++;
    }

    await prisma.vehicleVariantSpecification.upsert({
      where: { variantId: variant.id },
      update: commonSpecifications,
      create: {
        variantId: variant.id,
        ...commonSpecifications
      }
    });
  }

  console.log("========== METEOR 350 IMPORT ==========");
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
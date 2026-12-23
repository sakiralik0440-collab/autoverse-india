import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  { name: "Emerald", abs: "Dual Channel ABS" },
  { name: "Stealth Black", abs: "Dual Channel ABS" },
  { name: "Gun Grey", abs: "Dual Channel ABS" },
  { name: "Commando Sand", abs: "Dual Channel ABS" },
  { name: "Medallion Bronze", abs: "Dual Channel ABS" },
  { name: "Madras Red", abs: "Dual Channel ABS" },
  { name: "Jodhpur Blue", abs: "Dual Channel ABS" },
  { name: "Redditch Red", abs: "Single Channel ABS" },
  { name: "Halcyon Black", abs: "Single Channel ABS" }
];

const commonSpecifications = {
  engineCapacity: "349 cc",
  engineType: "Single Cylinder, 4-Stroke, Air-Oil Cooled",
  numberOfCylinders: 1,
  maxPower: "20.2 bhp (14.87 kW) @ 6100 rpm",
  maxTorque: "27 Nm @ 4000 rpm",
  coolingSystem: "Air-Oil Cooled",
  transmissionType: "5-Speed Constant Mesh",
  clutch: "Wet Multi-Plate Assist & Slipper Clutch",
  fuelType: "Petrol",
  fuelTank: "13 L",
  frontSuspension: "Telescopic 41 mm Forks",
  rearSuspension: "Twin Tube Emulsion Shock Absorbers, 6-Step Adjustable",
  frontTyre: "100/90-19",
  rearTyre: "120/80-18",
  length: "2145 mm",
  width: "785 mm",
  height: "1090 mm",
  wheelbase: "1390 mm",
  seatHeight: "805 mm",
  groundClearance: "170 mm",
  kerbWeight: "195 kg",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Classic 350",
      category: "bike",
      brand: {
        name: { contains: "Royal Enfield" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Royal Enfield Classic 350 not found!");
  }

  console.log("Classic 350 Vehicle ID:", vehicle.id);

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
          description: `Royal Enfield Classic 350 - ${item.name}`
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: `Royal Enfield Classic 350 - ${item.name}`
        }
      });
      added++;
    }

    const specifications = {
      ...commonSpecifications,
      abs: item.abs,
      frontBrake: "300 mm Disc",
      rearBrake: "270 mm Disc"
    };

    await prisma.vehicleVariantSpecification.upsert({
      where: { variantId: variant.id },
      update: specifications,
      create: {
        variantId: variant.id,
        ...specifications
      }
    });
  }

  console.log("========== CLASSIC 350 IMPORT ==========");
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
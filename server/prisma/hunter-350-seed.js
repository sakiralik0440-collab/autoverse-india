import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Base",
    frontBrake: "300 mm Disc",
    rearBrake: "153 mm Drum",
    abs: "Single Channel ABS",
    frontTyre: "100/80-17 Tube Type",
    rearTyre: "120/80-17 Tube Type",
    kerbWeight: "177 kg"
  },
  {
    name: "Base Premium",
    frontBrake: "300 mm Disc",
    rearBrake: "153 mm Drum",
    abs: "Single Channel ABS",
    frontTyre: "100/80-17 Tubeless",
    rearTyre: "120/80-17 Tubeless",
    kerbWeight: "177 kg"
  },
  {
    name: "Mid",
    frontBrake: "300 mm Disc",
    rearBrake: "270 mm Disc",
    abs: "Dual Channel ABS",
    frontTyre: "110/70-17 Tubeless",
    rearTyre: "140/70-17 Tubeless",
    kerbWeight: "181 kg"
  },
  {
    name: "Top",
    frontBrake: "300 mm Disc",
    rearBrake: "270 mm Disc",
    abs: "Dual Channel ABS",
    frontTyre: "110/70-17 Tubeless",
    rearTyre: "140/70-17 Tubeless",
    kerbWeight: "181 kg"
  }
];

const commonSpecifications = {
  engineCapacity: "349 cc",
  engineType: "Single Cylinder, 4-Stroke, Air-Oil Cooled",
  numberOfCylinders: 1,
  maxPower: "20.2 BHP @ 6100 rpm (14.87 kW)",
  maxTorque: "27 Nm @ 4000 rpm",
  coolingSystem: "Air-Oil Cooled",
  transmissionType: "5-Speed Constant Mesh",
  clutch: "Wet Multi-Plate Assist & Slipper Clutch",
  fuelType: "Petrol",
  fuelTank: "13 L",
  frontSuspension: "Telescopic 41 mm Forks",
  rearSuspension: "Twin Shock Absorbers, 6-Step Adjustable",
  length: "2055 mm",
  width: "810 mm",
  height: "1070 mm",
  wheelbase: "1370 mm",
  seatHeight: "790 mm",
  groundClearance: "160 mm",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Hunter 350",
      category: "bike",
      brand: {
        name: { contains: "Royal Enfield" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Royal Enfield Hunter 350 not found!");
  }

  console.log("Hunter 350 Vehicle ID:", vehicle.id);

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
          description: `Royal Enfield Hunter 350 - ${item.name}`
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: `Royal Enfield Hunter 350 - ${item.name}`
        }
      });
      added++;
    }

    const {
      name,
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

  console.log("========== HUNTER 350 IMPORT ==========");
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
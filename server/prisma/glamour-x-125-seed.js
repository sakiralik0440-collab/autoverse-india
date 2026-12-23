import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Glamour X Drum Brake",
    frontBrake: "Drum",
    rearBrake: "Drum",
    abs: "No ABS",
    kerbWeight: "125.5 kg"
  },
  {
    name: "Glamour X Disc Brake",
    frontBrake: "Disc",
    rearBrake: "Drum",
    abs: "No ABS",
    kerbWeight: "127 kg"
  },
  {
    name: "Glamour X ABS",
    frontBrake: "Disc with ABS",
    rearBrake: "Drum",
    abs: "ABS",
    kerbWeight: "128.5 kg"
  }
];

const commonSpecifications = {
  engineCapacity: "124.7 cc",
  engineType: "Air Cooled, 4-Stroke",
  numberOfCylinders: 1,
  maxPower: "8.5 kW @ 8250 rpm",
  maxTorque: "10.5 Nm @ 6500 rpm",
  mileage: "Up to 65 km/l (claimed, E20 fuel)",
  coolingSystem: "Air Cooled",
  transmissionType: "Manual",
  clutch: "Wet Type, Multi-Plate",
  fuelType: "Petrol",
  fuelTank: "10 L",
  frontSuspension: "Telescopic (30 mm)",
  rearSuspension: "5-Step Adjustable Hydraulic Shock Absorbers",
  frontTyre: "80/100-18 Tubeless",
  rearTyre: "100/80-18 Tubeless",
  length: "2045 mm",
  width: "796 mm",
  height: "1126 mm",
  wheelbase: "1267 mm",
  seatHeight: "790 mm",
  groundClearance: "170 mm",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Glamour X 125",
      category: "bike",
      brand: {
        name: { contains: "Hero" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Hero Glamour X 125 not found!");
  }

  console.log("Hero Glamour X Vehicle ID:", vehicle.id);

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
          description: "Hero Glamour X 125 official variant"
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: "Hero Glamour X 125 official variant"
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
      where: { variantId: variant.id },
      update: specifications,
      create: {
        variantId: variant.id,
        ...specifications
      }
    });
  }

  console.log("========== GLAMOUR X 125 IMPORT ==========");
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
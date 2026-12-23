import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Drum - Alloy",
    description: "TVS Jupiter 125 Drum Alloy variant"
  },
  {
    name: "Disc",
    description: "TVS Jupiter 125 Disc variant"
  },
  {
    name: "DT SXC",
    description: "TVS Jupiter 125 Dual Tone SmartXonnect variant"
  },
  {
    name: "SmartXonnect",
    description: "TVS Jupiter 125 SmartXonnect variant"
  },
  {
    name: "ABS SXC",
    description: "TVS Jupiter 125 ABS SmartXonnect variant"
  }
];

const specifications = {
  engineCapacity: "124.8 cc",
  engineType: "Single Cylinder, 4-Stroke, Air Cooled",
  numberOfCylinders: 1,
  maxPower: "6.0 kW @ 6500 rpm (6.3 kW with iGO Assist)",
  maxTorque: "10.5 Nm @ 4500 rpm (11.1 Nm with iGO Assist)",
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  fuelType: "Petrol",
  fuelTank: "5.1 L",
  frontSuspension: "Telescopic Hydraulic",
  rearSuspension: "Twin Tube Emulsion Shock Absorber, 3-Step Adjustable",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/90-12 Tubeless",
  length: "1852 mm",
  width: "691 mm",
  height: "1168 mm",
  wheelbase: "1275 mm",
  groundClearance: "163 mm",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Jupiter 125",
      category: "scooter",
      brand: {
        name: { contains: "TVS" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("TVS Jupiter 125 not found!");
  }

  console.log("TVS Jupiter 125 Vehicle ID:", vehicle.id);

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

  console.log("========== JUPITER 125 IMPORT ==========");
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
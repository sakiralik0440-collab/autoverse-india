import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Drum",
    frontBrake: "130 mm Drum",
    description: "TVS Jupiter Drum variant"
  },
  {
    name: "Drum Alloy",
    frontBrake: "130 mm Drum",
    description: "TVS Jupiter Drum Alloy variant"
  },
  {
    name: "Drum SXC",
    frontBrake: "130 mm Drum",
    description: "TVS Jupiter SmartXonnect Drum variant"
  },
  {
    name: "Disc SXC",
    frontBrake: "220 mm Disc",
    description: "TVS Jupiter SmartXonnect Disc variant"
  },
  {
    name: "Dual Tone",
    frontBrake: "220 mm Disc",
    description: "TVS Jupiter Dual Tone variant"
  }
];

const commonSpecifications = {
  engineCapacity: "113.3 cc",
  engineType: "Single Cylinder, 4-Stroke, CVTi, Fuel Injection",
  numberOfCylinders: 1,
  maxPower: "5.9 kW @ 6500 rpm",
  maxTorque: "9.8 Nm @ 5000 rpm (with Assist)",
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  fuelType: "Petrol",
  fuelTank: "5.1 L",
  rearBrake: "130 mm Drum",
  frontSuspension: "Telescopic Hydraulic",
  rearSuspension: "Twin Tube Emulsion Type Shock Absorber, 3-Step Adjustable",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/90-12 Tubeless",
  length: "1848 mm",
  width: "665 mm",
  height: "1158 mm",
  wheelbase: "1275 mm",
  groundClearance: "163 mm",
  kerbWeight: "105 kg",
  seatCapacity: 2,
  emissionStandard: "BS6 OBD2B"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Jupiter 110",
      category: "scooter",
      brand: {
        name: { contains: "TVS" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("TVS Jupiter 110 not found!");
  }

  console.log("TVS Jupiter Vehicle ID:", vehicle.id);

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

  console.log("========== JUPITER 110 IMPORT ==========");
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
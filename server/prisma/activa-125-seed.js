import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "DLX",
    description: "Honda Activa 125 DLX variant",
    frontBrake: "Front Disc",
    rearBrake: "Drum",
    abs: "Combined Braking System (CBS)",
    kerbWeight: "107 kg"
  },
  {
    name: "H-Smart",
    description: "Honda Activa 125 H-Smart variant with Smart Key",
    frontBrake: "Front Disc",
    rearBrake: "Drum",
    abs: "Combined Braking System (CBS)",
    kerbWeight: "106 kg"
  }
];

const commonSpecifications = {
  engineCapacity: "123.92 cc",
  engineType: "4-Stroke, Single Cylinder, PGM-FI",
  numberOfCylinders: 1,
  maxPower: "6.20 kW @ 6500 rpm",
  maxTorque: "10.5 Nm @ 5000 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "Automatic CVT",
  fuelType: "Petrol",
  fuelTank: "5.3 L",
  frontSuspension: "Telescopic",
  rearSuspension: "3-Step Adjustable Spring Loaded Hydraulic",
  wheelbase: "1260 mm",
  groundClearance: "162 mm",
  seatCapacity: 2,
  emissionStandard: "OBD2B"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Activa 125",
      category: "scooter",
      brand: {
        name: { contains: "Honda" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Honda Activa 125 not found!");
  }

  console.log("Honda Activa 125 Vehicle ID:", vehicle.id);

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

  console.log("========== ACTIVA 125 IMPORT ==========");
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
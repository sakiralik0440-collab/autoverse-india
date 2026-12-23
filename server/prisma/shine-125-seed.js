import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Shine 125 Drum",
    frontBrake: "Drum - 130 mm",
    description: "Drum brake variant. Charging socket optional."
  },
  {
    name: "Shine 125 Disc",
    frontBrake: "Disc - 240 mm",
    description: "Disc brake variant with USB Type-C charging socket."
  }
];

const commonSpecifications = {
  engineCapacity: "123.94 cc",
  engineType: "Single Cylinder, PGM-FI",
  numberOfCylinders: 1,
  maxPower: "7.93 kW @ 7500 rpm",
  maxTorque: "11 Nm @ 6000 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "5-Speed",
  fuelType: "Petrol",
  emissionStandard: "OBD2B, E20 Compliant",
  rearBrake: "Drum with CBS"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Shine 125",
      category: "bike",
      brand: {
        name: {
          contains: "Honda"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error(
      "Honda Shine 125 not found. Check vehicle model and brand name."
    );
  }

  console.log("Honda Shine 125 Vehicle ID:", vehicle.id);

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

    const specifications = {
      ...commonSpecifications,
      frontBrake: item.frontBrake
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

  console.log("========== HONDA SHINE 125 ==========");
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
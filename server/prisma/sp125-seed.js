import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Honda SP125 Drum (STD)",
    frontBrake: "Drum",
    kerbWeight: "116 kg"
  },
  {
    name: "Honda SP125 Disc (DLX)",
    frontBrake: "Disc",
    kerbWeight: "117 kg"
  }
];

const commonSpecifications = {
  engineCapacity: "123.94 cc",
  engineType: "Single Cylinder, PGM-FI",
  numberOfCylinders: 1,
  maxPower: "8 kW",
  maxTorque: "10.9 Nm",
  transmissionType: "5-Speed",
  fuelType: "Petrol",
  fuelTank: "11 L",
  coolingSystem: "Air Cooled",
  emissionStandard: "OBD2B",
  rearBrake: "Drum with CBS"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "SP 125",
      category: "bike",
      brand: {
        name: {
          contains: "Honda"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Honda SP125 not found in database!");
  }

  console.log("SP125 Vehicle ID:", vehicle.id);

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
          description: "Official Honda SP125 variant"
        }
      });

      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: "Official Honda SP125 variant"
        }
      });

      added++;
    }

    const specifications = {
      ...commonSpecifications,
      frontBrake: item.frontBrake,
      kerbWeight: item.kerbWeight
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

  console.log("========== HONDA SP125 IMPORT ==========");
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
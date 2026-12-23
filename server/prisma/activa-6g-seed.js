import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "STD",
    description: "Honda Activa 6G Standard variant"
  },
  {
    name: "DLX",
    description: "Honda Activa 6G Deluxe variant"
  },
  {
    name: "H-Smart",
    description: "Honda Activa 6G H-Smart variant with Smart Key"
  }
];

const specifications = {
  engineCapacity: "109.51 cc",
  engineType: "4-Stroke, SI, Single Cylinder",
  numberOfCylinders: 1,
  maxPower: "5.88 kW @ 8000 rpm",
  maxTorque: "9.05 Nm @ 5500 rpm",
  coolingSystem: "Fan Cooled",
  transmissionType: "Automatic (CVT)",
  fuelType: "Petrol",
  fuelTank: "5.3 L",
  frontBrake: "Drum",
  rearBrake: "Drum",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/100-10 Tubeless",
  frontSuspension: "Telescopic",
  rearSuspension: "3-Step Adjustable Spring Loaded Hydraulic",
  seatCapacity: 2,
  emissionStandard: "OBD2B"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Activa 6G",
      category: "scooter",
      brand: {
        name: { contains: "Honda" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Honda Activa 6G not found!");
  }

  console.log("Honda Activa 6G Vehicle ID:", vehicle.id);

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

  console.log("========== ACTIVA 6G IMPORT ==========");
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
  
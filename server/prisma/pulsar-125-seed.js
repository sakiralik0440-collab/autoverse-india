import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Pulsar 125 Single Seat LCD",
    frontBrake: "240 mm Disc"
  },
  {
    name: "Pulsar 125 Single Seat TFT",
    frontBrake: "260 mm Disc"
  },
  {
    name: "Pulsar 125 Split Seat TFT",
    frontBrake: "260 mm Disc"
  }
];

const commonSpecifications = {
  engineCapacity: "124.59 cc",
  engineType: "4-Stroke, 2-Valve, Single Cylinder",
  numberOfCylinders: 1,
  maxPower: "12.1 PS @ 8500 rpm",
  maxTorque: "11.4 Nm @ 6500 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "5-Speed Constant Mesh",
  fuelType: "Petrol",
  fuelTank: "11 L",
  rearBrake: "130 mm Drum",
  emissionStandard: "BS6"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Pulsar 125",
      category: "bike",
      brand: {
        name: {
          contains: "Bajaj"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Bajaj Pulsar 125 not found!");
  }

  console.log("Pulsar 125 Vehicle ID:", vehicle.id);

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
          description: "Official Bajaj Pulsar 125 variant"
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: "Official Bajaj Pulsar 125 variant"
        }
      });
      added++;
    }

    const specifications = {
      ...commonSpecifications,
      frontBrake: item.frontBrake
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

  console.log("========== PULSAR 125 IMPORT ==========");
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
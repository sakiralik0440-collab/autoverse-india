import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "SPLENDOR + DRUM BRAKE OBD2B",
    price: "79624"
  },
  {
    name: "SPLENDOR + I3S OBD2B",
    price: "80452"
  },
  {
    name: "SPLENDOR + SPECIAL EDITIONS OBD2B",
    price: "82073"
  },
  {
    name: "SPLENDOR + 125 MILLION EDITION",
    price: "82073"
  }
];

const specifications = {
  engineCapacity: "97.2 cc",
  maxPower: "5.9 kW (8.02 PS) @ 8000 rpm",
  maxTorque: "8.05 Nm @ 6000 rpm",
  mileage: "70 kmpl (claimed)",
  frontBrake: "Drum",
  rearBrake: "Drum",
  fuelType: "Petrol"
};

async function main() {
  try {
    const vehicle = await prisma.vehicle.findFirst({
      where: {
        model: "Splendor Plus",
        brand: {
          name: "Hero MotoCorp"
        }
      }
    });

    if (!vehicle) {
      throw new Error("Splendor Plus vehicle not found!");
    }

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
          data: { price: item.price }
        });

        updated++;
      } else {
        variant = await prisma.vehicleVariant.create({
          data: {
            vehicleId: vehicle.id,
            name: item.name,
            price: item.price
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

    console.log("========== VARIANT IMPORT ==========");
    console.log("Total variants:", variants.length);
    console.log("Added:", added);
    console.log("Updated:", updated);
    console.log("Specifications added successfully!");

  } catch (error) {
    console.error("Seed Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
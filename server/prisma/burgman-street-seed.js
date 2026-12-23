import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Ride Connect Edition",
    description: "Suzuki Burgman Street Ride Connect Edition"
  },
  {
    name: "Ride Connect TFT Edition",
    description: "Suzuki Burgman Street Ride Connect TFT Edition with 4.2-inch TFT display and keyless system"
  }
];

const specifications = {
  engineCapacity: "124 cc",
  engineType: "4-Stroke, Single Cylinder, Air-Cooled, SOHC",
  numberOfCylinders: 1,
  maxPower: "6.2 kW @ 6500 rpm",
  maxTorque: "10.2 Nm @ 5250 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  fuelType: "Petrol",
  fuelTank: "5.5 L",
  frontBrake: "Disc",
  rearBrake: "Drum",
  abs: "Combined Brake System (CBS)",
  frontSuspension: "Telescopic",
  rearSuspension: "Swing Arm Type",
  frontTyre: "90/90-12 54J Tubeless",
  rearTyre: "100/80-12 56J Tubeless",
  length: "1860 mm",
  width: "700 mm",
  height: "1140 mm",
  wheelbase: "1285 mm",
  groundClearance: "160 mm",
  seatHeight: "775 mm",
  fuelType: "Petrol",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Burgman Street",
      category: "scooter",
      brand: {
        name: { contains: "Suzuki" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Suzuki Burgman Street not found!");
  }

  console.log("Vehicle ID:", vehicle.id);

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

  console.log("========== BURGMAN STREET ==========");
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
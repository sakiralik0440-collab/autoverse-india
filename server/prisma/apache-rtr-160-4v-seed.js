import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  { name: "RM Disc (Black Edition)", abs: "Single Channel ABS" },
  { name: "Single Channel ABS", abs: "Single Channel ABS" },
  { name: "Dual Channel ABS with USD", abs: "Dual Channel ABS" },
  { name: "TFT with Map Mirroring", abs: "Dual Channel ABS" }
];

const commonSpecifications = {
  engineCapacity: "159.7 cc",
  engineType: "SI, 4-Stroke, Oil Cooled, SOHC, Fuel Injection",
  numberOfCylinders: 1,
  maxPower: "17.55 PS @ 9250 rpm (Sport Mode)",
  maxTorque: "14.73 Nm @ 7500 rpm (Sport Mode)",
  coolingSystem: "Oil Cooled with Ram Air Assist",
  transmissionType: "5-Speed",
  fuelType: "Petrol",
  fuelTank: "12 L",
  frontBrake: "270 mm Petal Disc",
  rearBrake: "240 mm Petal Disc",
  maxSpeed: "114 km/h (Sport Mode)",
  groundClearance: "180 mm",
  seatHeight: "800 mm",
  wheelbase: "1357 mm"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Apache RTR 160 4V",
      category: "bike",
      brand: {
        name: { contains: "TVS" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("TVS Apache RTR 160 4V not found!");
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
          description: "Official TVS Apache RTR 160 4V variant"
        }
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          description: "Official TVS Apache RTR 160 4V variant"
        }
      });
      added++;
    }

    const specifications = {
      ...commonSpecifications,
      abs: item.abs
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

  console.log("========== APACHE RTR 160 4V IMPORT ==========");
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
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variant = {
  name: "Standard (Disc ABS)",
  description: "Honda Unicorn 160 Standard official variant"
};

const specifications = {
  engineCapacity: "162.71 cc",
  engineType: "4-Stroke, SI, Single Cylinder",
  numberOfCylinders: 1,
  maxPower: "9.7 kW @ 7500 rpm",
  maxTorque: "14.58 Nm @ 5250 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "5-Speed",
  clutch: "Multiplate Wet Clutch",
  fuelType: "Petrol",
  fuelTank: "13 L",
  frontBrake: "240 mm Disc",
  rearBrake: "130 mm Drum",
  abs: "Single-Channel ABS",
  frontSuspension: "Telescopic",
  rearSuspension: "Hydraulic Monoshock",
  frontTyre: "80/100-18 Tubeless",
  rearTyre: "100/90-18 Tubeless",
  length: "2081 mm",
  width: "756 mm",
  height: "1103 mm",
  wheelbase: "1335 mm",
  seatHeight: "798 mm",
  groundClearance: "187 mm",
  kerbWeight: "139 kg",
  seatCapacity: 2,
  emissionStandard: "OBD2B"
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Unicorn",
      category: "bike",
      brand: {
        name: { contains: "Honda" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Honda Unicorn not found!");
  }

  console.log("Honda Unicorn Vehicle ID:", vehicle.id);

  let existingVariant = await prisma.vehicleVariant.findFirst({
    where: {
      vehicleId: vehicle.id,
      name: variant.name
    }
  });

  if (existingVariant) {
    await prisma.vehicleVariant.update({
      where: { id: existingVariant.id },
      data: {
        description: variant.description
      }
    });
  } else {
    existingVariant = await prisma.vehicleVariant.create({
      data: {
        vehicleId: vehicle.id,
        ...variant
      }
    });
  }

  await prisma.vehicleVariantSpecification.upsert({
    where: {
      variantId: existingVariant.id
    },
    update: specifications,
    create: {
      variantId: existingVariant.id,
      ...specifications
    }
  });

  console.log("========== HONDA UNICORN IMPORT ==========");
  console.log("Variant:", variant.name);
  console.log("Specifications saved successfully!");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
  
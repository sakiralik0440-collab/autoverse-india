import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Standard Edition",
    description: "Suzuki Avenis 125 Standard Edition"
  },
  {
    name: "Ride Connect Edition",
    description: "Suzuki Avenis 125 Bluetooth-enabled Ride Connect Edition"
  },
  {
    name: "Special Edition",
    description: "Suzuki Avenis 125 Special Edition"
  }
];

const specifications = {
  engineCapacity: "124.3 cc",
  engineType: "4-Stroke, Single Cylinder, Air Cooled, SOHC, 2-Valve",
  numberOfCylinders: 1,
  maxPower: "8.7 PS @ 6750 rpm",
  maxTorque: "10 Nm @ 5500 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "CVT Automatic",
  fuelType: "Petrol",
  fuelTank: "5.2 L",
  frontBrake: "Disc",
  rearBrake: "Drum",
  abs: "Combined Brake System (CBS)",
  frontSuspension: "Telescopic",
  rearSuspension: "Swing Arm",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/100-10 Tubeless",
  length: "1895 mm",
  width: "710 mm",
  height: "1175 mm",
  wheelbase: "1265 mm",
  groundClearance: "160 mm",
  seatHeight: "780 mm",
  kerbWeight: "106 kg",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: "Avenis",
      category: "scooter",
      brand: {
        name: { contains: "Suzuki" }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Suzuki Avenis not found!");
  }

  console.log("Suzuki Avenis Vehicle ID:", vehicle.id);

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

  console.log("========== SUZUKI AVENIS ==========");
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
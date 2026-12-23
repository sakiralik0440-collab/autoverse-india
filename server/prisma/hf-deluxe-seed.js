import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const vehicleInfo = {
  brand: "Hero MotoCorp",
  model: "HF Deluxe"
};

const variants = [
  {
    name: "HF Deluxe All Black OBD2B",
    price: "59477"
  },
  {
    name: "HF Deluxe Pro",
    price: "72620"
  },
  {
    name: "HF Deluxe i3S Cast OBD2B",
    price: "70442"
  },
  {
    name: "HF Deluxe Kick Cast OBD2B",
    price: "63877"
  },
  {
    name: "HF Deluxe Self Cast OBD2B",
    price: "68792"
  }
];

const specifications = {
  engineCapacity: "97.2 cc",
  engineType: "Air cooled, 4-stroke, Single cylinder, OHC",
  numberOfCylinders: 1,
  maxPower: "5.9 kW @ 8000 rpm",
  maxTorque: "8.05 Nm @ 6000 rpm",
  coolingSystem: "Air Cooled",
  transmissionType: "4-speed Constant Mesh",
  clutch: "Multiplate Wet Type",
  fuelTank: "9.6 L",
  fuelType: "Petrol",
  frontBrake: "Drum 130 mm",
  rearBrake: "Drum 130 mm, Integrated Braking System",
  frontSuspension: "Telescopic Hydraulic Shock Absorbers",
  rearSuspension: "2-Step Adjustable Hydraulic Shock Absorbers",
  frontTyre: "80/100-18 M/C 47P Tubeless",
  rearTyre: "80/100-18 M/C 54P Tubeless",
  length: "1965 mm",
  width: "720 mm",
  height: "1045 mm",
  wheelbase: "1235 mm",
  seatHeight: "805 mm",
  groundClearance: "165 mm",
  kerbWeight: "112 kg"
};

async function main() {
  const brand = await prisma.brand.findUnique({
    where: { name: vehicleInfo.brand }
  });

  if (!brand) {
    throw new Error("Hero MotoCorp brand not found!");
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: {
      brandId: brand.id,
      model: vehicleInfo.model,
      category: "bike"
    }
  });

  if (!vehicle) {
    throw new Error("HF Deluxe vehicle not found!");
  }
  console.log("HF Deluxe Vehicle ID:", vehicle.id);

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
          price: item.price,
          description: "Ex-showroom Delhi price; confirm local dealer price."
        }
      });

      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          price: item.price,
          description: "Ex-showroom Delhi price; confirm local dealer price."
        }
      });

      added++;
    }

    await prisma.vehicleVariantSpecification.upsert({
      where: { variantId: variant.id },
      update: specifications,
      create: {
        variantId: variant.id,
        ...specifications
      }
    });
  }

  console.log("========== HF DELUXE IMPORT ==========");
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
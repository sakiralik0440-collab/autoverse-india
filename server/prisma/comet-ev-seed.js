import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Executive",
    description: "MG Comet EV Executive"
  },
  {
    name: "Excite",
    description: "MG Comet EV Excite"
  },
  {
    name: "Excite FC",
    description: "MG Comet EV Excite with AC Fast Charging"
  },
  {
    name: "Exclusive",
    description: "MG Comet EV Exclusive"
  },
  {
    name: "Exclusive FC",
    description: "MG Comet EV Exclusive with AC Fast Charging"
  }
];

const commonSpecifications = {
  batteryCapacity: "17.4 kWh",
  engineType: "Permanent Magnet Synchronous Motor",
  maxPower: "42 PS",
  maxTorque: "110 Nm",
  range: "230 km (ARAI certified)",
  transmissionType: "Automatic",
  fuelType: "Electric",
  frontSuspension: "McPherson Strut",
  rearSuspension: "Multi-Link Coil Suspension",
  frontTyre: "145/70 R12",
  rearTyre: "145/70 R12",
  length: "2974 mm",
  width: "1505 mm",
  height: "1640 mm",
  wheelbase: "2010 mm",
  seatCapacity: 4
};

async function main() {
  const vehicle = await prisma.vehicle.findUnique({
    where: {
      id: 50
    }
  });

  if (!vehicle) {
    throw new Error("MG Comet EV not found!");
  }

  console.log("Vehicle:", vehicle.model);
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

    const specifications = {
      ...commonSpecifications,
      ...(item.name.includes("FC")
        ? {
            chargingTime: "Approximately 3.5 hours (7.4 kW AC, 0–100%)"
          }
        : {
            chargingTime: "Approximately 7 hours (3.3 kW AC, 0–100%)"
          })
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

  console.log("========== MG COMET EV ==========");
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
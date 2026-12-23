import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "XE MR",
    description: "Tata Tiago.ev XE Medium Range",
    batteryCapacity: "19.2 kWh",
    maxPower: "45 kW",
    maxTorque: "110 Nm",
    range: "223 km (MIDC)"
  },
  {
    name: "XT MR",
    description: "Tata Tiago.ev XT Medium Range",
    batteryCapacity: "19.2 kWh",
    maxPower: "45 kW",
    maxTorque: "110 Nm",
    range: "223 km (MIDC)"
  },
  {
    name: "XT LR",
    description: "Tata Tiago.ev XT Long Range",
    batteryCapacity: "24 kWh",
    maxPower: "55 kW",
    maxTorque: "114 Nm",
    range: "293 km (MIDC)"
  },
  {
    name: "XZ+ LR",
    description: "Tata Tiago.ev XZ Plus Long Range",
    batteryCapacity: "24 kWh",
    maxPower: "55 kW",
    maxTorque: "114 Nm",
    range: "293 km (MIDC)"
  },
  {
    name: "XZ+ Tech LUX LR",
    description: "Tata Tiago.ev XZ Plus Tech Lux Long Range",
    batteryCapacity: "24 kWh",
    maxPower: "55 kW",
    maxTorque: "114 Nm",
    range: "293 km (MIDC)"
  }
];

const commonSpecifications = {
  engineType: "Permanent Magnet Synchronous Motor",
  transmissionType: "Fully Automatic Drive",
  fuelType: "Electric",
  coolingSystem: "Liquid Cooled",
  frontBrake: "Disc",
  rearBrake: "Drum",
  frontSuspension: "Independent Lower Wishbone MacPherson Strut",
  rearSuspension: "Twist Beam with Coil Spring",
  frontTyre: "175/65 R14",
  rearTyre: "175/65 R14",
  length: "3769 mm",
  width: "1677 mm",
  height: "1536 mm",
  wheelbase: "2400 mm",
  seatCapacity: 5
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: {
        contains: "Tiago"
      },
      brand: {
        name: {
          contains: "Tata"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Tata Tiago EV not found! Check vehicle model and brand.");
  }

  console.log("Tata Tiago EV Vehicle ID:", vehicle.id);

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

    const {
      name,
      description,
      ...variantSpecifications
    } = item;

    const specifications = {
      ...commonSpecifications,
      ...variantSpecifications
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

  console.log("========== TATA TIAGO EV ==========");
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
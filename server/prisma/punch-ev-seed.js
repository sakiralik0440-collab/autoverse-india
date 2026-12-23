import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Smart 25 kWh",
    description: "Tata Punch.ev Smart Medium Range",
    batteryCapacity: "25 kWh",
    maxPower: "60 kW",
    maxTorque: "114 Nm",
    range: "315 km (MIDC)"
  },
  {
    name: "Adventure 25 kWh",
    description: "Tata Punch.ev Adventure Medium Range",
    batteryCapacity: "25 kWh",
    maxPower: "60 kW",
    maxTorque: "114 Nm",
    range: "315 km (MIDC)"
  },
  {
    name: "Adventure LR 35 kWh",
    description: "Tata Punch.ev Adventure Long Range",
    batteryCapacity: "35 kWh",
    maxPower: "90 kW",
    maxTorque: "190 Nm",
    range: "421 km (MIDC)"
  },
  {
    name: "Adventure S LR 35 kWh",
    description: "Tata Punch.ev Adventure S Long Range",
    batteryCapacity: "35 kWh",
    maxPower: "90 kW",
    maxTorque: "190 Nm",
    range: "421 km (MIDC)"
  },
  {
    name: "Empowered LR 35 kWh",
    description: "Tata Punch.ev Empowered Long Range",
    batteryCapacity: "35 kWh",
    maxPower: "90 kW",
    maxTorque: "190 Nm",
    range: "421 km (MIDC)"
  },
  {
    name: "Empowered+ LR 35 kWh",
    description: "Tata Punch.ev Empowered Plus Long Range",
    batteryCapacity: "35 kWh",
    maxPower: "90 kW",
    maxTorque: "190 Nm",
    range: "421 km (MIDC)"
  }
];

const commonSpecifications = {
  engineType: "Permanent Magnet Synchronous Motor",
  transmissionType: "Automatic",
  fuelType: "Electric",
  coolingSystem: "Liquid Cooled",
  frontBrake: "Disc",
  rearBrake: "Drum",
  frontSuspension: "Independent Lower Wishbone MacPherson Strut",
  rearSuspension: "Semi-Independent Twist Beam",
  length: "3857 mm",
  width: "1742 mm",
  height: "1633 mm",
  wheelbase: "2445 mm",
  groundClearance: "190 mm",
  seatCapacity: 5
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: {
        contains: "Punch EV"
      },
      brand: {
        name: {
          contains: "Tata"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Tata Punch EV not found! Check vehicle model and brand.");
  }

  console.log("Tata Punch EV Vehicle ID:", vehicle.id);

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

  console.log("========== TATA PUNCH EV ==========");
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
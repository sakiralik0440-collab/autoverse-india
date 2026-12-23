import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Creative + MR",
    description: "Tata Nexon.ev Creative Plus Medium Range",
    batteryCapacity: "30 kWh",
    maxPower: "95 kW",
    maxTorque: "215 Nm",
    range: "325 km (MIDC)"
  },
  {
    name: "Fearless MR",
    description: "Tata Nexon.ev Fearless Medium Range",
    batteryCapacity: "30 kWh",
    maxPower: "95 kW",
    maxTorque: "215 Nm",
    range: "325 km (MIDC)"
  },
  {
    name: "Creative 45",
    description: "Tata Nexon.ev Creative 45 Long Range",
    batteryCapacity: "45 kWh",
    maxPower: "106 kW",
    maxTorque: "215 Nm",
    range: "489 km (MIDC)"
  },
  {
    name: "Fearless 45",
    description: "Tata Nexon.ev Fearless 45 Long Range",
    batteryCapacity: "45 kWh",
    maxPower: "106 kW",
    maxTorque: "215 Nm",
    range: "489 km (MIDC)"
  },
  {
    name: "Empowered 45",
    description: "Tata Nexon.ev Empowered 45 Long Range",
    batteryCapacity: "45 kWh",
    maxPower: "106 kW",
    maxTorque: "215 Nm",
    range: "489 km (MIDC)"
  },
  {
    name: "Empowered +A 45",
    description: "Tata Nexon.ev Empowered Plus A 45 Long Range",
    batteryCapacity: "45 kWh",
    maxPower: "106 kW",
    maxTorque: "215 Nm",
    range: "489 km (MIDC)"
  }
];

const commonSpecifications = {
  engineType: "Permanent Magnet Synchronous Motor",
  transmissionType: "Automatic",
  fuelType: "Electric",
  coolingSystem: "Liquid Cooled",
  frontBrake: "Disc",
  rearBrake: "Disc",
  frontSuspension: "Independent MacPherson Strut with Coil Spring",
  rearSuspension: "Twist Beam with Dual Path Strut",
  length: "3995 mm",
  width: "1802 mm",
  height: "1625 mm",
  wheelbase: "2498 mm",
  groundClearance: "190 mm",
  seatCapacity: 5
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: {
        contains: "Nexon"
      },
      brand: {
        name: {
          contains: "Tata"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Tata Nexon EV not found! Check vehicle model and brand.");
  }

  console.log("Tata Nexon EV Vehicle ID:", vehicle.id);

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

  console.log("========== TATA NEXON EV ==========");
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
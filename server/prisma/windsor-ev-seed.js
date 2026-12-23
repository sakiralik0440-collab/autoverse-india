import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Excite",
    description: "MG Windsor EV Excite 38 kWh",
    batteryCapacity: "38 kWh",
    range: "332 km (MIDC)",
    frontTyre: "215/60 R17"
  },
  {
    name: "Exclusive",
    description: "MG Windsor EV Exclusive 38 kWh",
    batteryCapacity: "38 kWh",
    range: "332 km (MIDC)",
    frontTyre: "215/55 R18"
  },
  {
    name: "Essence",
    description: "MG Windsor EV Essence 38 kWh",
    batteryCapacity: "38 kWh",
    range: "332 km (MIDC)",
    frontTyre: "215/55 R18"
  },
  {
    name: "Exclusive Pro",
    description: "MG Windsor EV Exclusive Pro 52.9 kWh",
    batteryCapacity: "52.9 kWh",
    range: "449 km (MIDC)",
    frontTyre: "215/55 R18"
  },
  {
    name: "Essence Pro",
    description: "MG Windsor EV Essence Pro 52.9 kWh",
    batteryCapacity: "52.9 kWh",
    range: "449 km (MIDC)",
    frontTyre: "215/55 R18"
  }
];

const commonSpecifications = {
  engineType: "Permanent Magnet Synchronous Motor",
  maxPower: "100 kW (136 PS)",
  maxTorque: "200 Nm",
  transmissionType: "Automatic",
  fuelType: "Electric",
  frontBrake: "Disc",
  rearBrake: "Disc",
  frontSuspension: "MacPherson Strut",
  rearSuspension: "Torsion Beam",
  rearTyre: "215/60 R17 or 215/55 R18 (variant dependent)",
  length: "4295 mm",
  width: "1850 mm",
  height: "1677 mm",
  wheelbase: "2700 mm",
  groundClearance: "186 mm",
  seatCapacity: 5
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: {
        contains: "Windsor"
      },
      brand: {
        name: {
          contains: "MG"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("MG Windsor EV not found! Check vehicle model and brand.");
  }

  console.log("MG Windsor EV Vehicle ID:", vehicle.id);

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

  console.log("========== MG WINDSOR EV ==========");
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
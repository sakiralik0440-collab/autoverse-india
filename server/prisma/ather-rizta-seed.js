import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "Rizta S 123 km",
    description: "Ather Rizta S with 123 km IDC range",
    batteryCapacity: "2.9 kWh",
    range: "123 km (IDC)"
  },
  {
    name: "Rizta S 161 km",
    description: "Ather Rizta S with 161 km IDC range",
    batteryCapacity: "3.5 kWh",
    range: "161 km (IDC)"
  },
  {
    name: "Rizta Z 123 km",
    description: "Ather Rizta Z with 123 km IDC range",
    batteryCapacity: "2.9 kWh",
    range: "123 km (IDC)"
  },
  {
    name: "Rizta Z 161 km",
    description: "Ather Rizta Z with 161 km IDC range",
    batteryCapacity: "3.5 kWh",
    range: "161 km (IDC)"
  }
];

const commonSpecifications = {
  engineType: "Permanent Magnet Synchronous Motor (PMSM)",
  maxPower: "4.3 kW",
  maxTorque: "22 Nm",
  maxSpeed: "80 km/h",
  transmissionType: "Belt Drive",
  fuelType: "Electric",
  frontBrake: "200 mm Disc",
  rearBrake: "Drum with CBS",
  abs: "Combined Braking System",
  frontSuspension: "Telescopic",
  rearSuspension: "Monoshock",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "100/80-12 Tubeless",
  wheelbase: "1285 mm",
  groundClearance: "150 mm",
  seatHeight: "780 mm",
  kerbWeight: "125 kg",
  seatCapacity: 2
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: {
        contains: "Rizta"
      },
      brand: {
        name: {
          contains: "Ather"
        }
      }
    }
  });

  if (!vehicle) {
    throw new Error("Ather Rizta not found! Check vehicle model and brand.");
  }

  console.log("Ather Rizta Vehicle ID:", vehicle.id);
  console.log("Vehicle Category:", vehicle.category);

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

  console.log("========== ATHER RIZTA ==========");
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
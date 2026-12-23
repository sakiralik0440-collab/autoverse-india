import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const variants = [
  {
    name: "TVS iQube 2.3 kWh",
    batteryCapacity: "2.3 kWh",
    range: "114 km IDC",
    maxSpeed: "68 km/h",
    chargingTime: "2 hours 25 minutes (10–80%)",
    kerbWeight: "109 kg",
  },
  {
    name: "TVS iQube 3.1 kWh",
    batteryCapacity: "3.1 kWh",
    range: "123 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "3 hours 30 minutes (10–80%)",
    kerbWeight: "116.8 kg",
  },
  {
    name: "TVS iQube 3.5 kWh",
    batteryCapacity: "3.5 kWh",
    range: "145 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "3 hours 45 minutes (10–80%)",
    kerbWeight: "119.1 kg",
  },
  {
    name: "TVS iQube MillionR Edition",
    batteryCapacity: "3.5 kWh",
    range: "145 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "3 hours 45 minutes (10–80%)",
    kerbWeight: "119.1 kg",
  },
  {
    name: "TVS iQube S 4.7 kWh",
    batteryCapacity: "4.7 kWh",
    range: "175 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "3 hours 15 minutes (10–80%)",
    kerbWeight: "128.8 kg",
  },
  {
    name: "TVS iQube ST 5.3 kWh",
    batteryCapacity: "5.3 kWh",
    range: "212 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "4 hours (10–80%)",
    kerbWeight: "132 kg",
  },
  {
    name: "TVS iQube ST Android Auto",
    batteryCapacity: "5.4 kWh",
    range: "212 km IDC",
    maxSpeed: "82 km/h",
    chargingTime: "4 hours (10–80%)",
    kerbWeight: "132 kg",
  },
];

const commonSpecifications = {
  engineType: "BLDC Hub Mounted Electric Motor",
  maxPower: "4.4 kW Peak",
  maxTorque: "140 Nm Peak",
  fuelType: "Electric",
  transmissionType: "Automatic",
  batteryCapacity: null,
  frontBrake: "220 mm Disc (where equipped)",
  rearBrake: "130 mm Drum",
  frontSuspension: "Telescopic",
  rearSuspension: "Hydraulic Twin Tube Shock Absorber",
  frontTyre: "90/90-12 Tubeless",
  rearTyre: "90/90-12 Tubeless",
  length: "1805 mm",
  width: "645 mm",
  height: "1140 mm",
  wheelbase: "1301 mm",
  seatHeight: "770 mm",
  groundClearance: "157 mm",
  fuelTank: null,
  seatCapacity: 2,
};

async function main() {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      model: { contains: "iQube" },
      brand: {
        name: { contains: "TVS" },
      },
    },
    include: {
      brand: true,
    },
  });

  if (!vehicle) {
    console.log("TVS iQube vehicle not found in database.");
    return;
  }

  console.log("Vehicle ID:", vehicle.id);
  console.log("Vehicle:", vehicle.brand.name, vehicle.model);

  let added = 0;
  let updated = 0;

  for (const item of variants) {
    const existingVariant = await prisma.vehicleVariant.findFirst({
      where: {
        vehicleId: vehicle.id,
        name: item.name,
      },
    });

    let variant;

    if (existingVariant) {
      variant = await prisma.vehicleVariant.update({
        where: { id: existingVariant.id },
        data: {
          price: null,
        },
      });
      updated++;
    } else {
      variant = await prisma.vehicleVariant.create({
        data: {
          vehicleId: vehicle.id,
          name: item.name,
          price: null,
        },
      });
      added++;
    }

    const {
      name,
      batteryCapacity,
      range,
      maxSpeed,
      chargingTime,
      kerbWeight,
    } = item;

    await prisma.vehicleVariantSpecification.upsert({
      where: {
        variantId: variant.id,
      },
      update: {
        ...commonSpecifications,
        batteryCapacity,
        range,
        maxSpeed,
        chargingTime,
        kerbWeight,
      },
      create: {
        variantId: variant.id,
        ...commonSpecifications,
        batteryCapacity,
        range,
        maxSpeed,
        chargingTime,
        kerbWeight,
      },
    });
  }

  console.log("Total variants:", variants.length);
  console.log("Added:", added);
  console.log("Updated:", updated);
  console.log("TVS iQube specifications saved successfully!");
}

main()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
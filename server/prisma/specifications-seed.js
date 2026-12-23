import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const specifications = [
  {
    brand: "Maruti Suzuki",
    model: "Swift",
    data: {
      engineCapacity: "1197 cc",
      engineType: "Z12E Petrol",
      numberOfCylinders: 3,
      maxPower: "81.58 PS @ 5700 rpm",
      maxTorque: "111.7 Nm @ 4300 rpm",
      mileage: "24.8 kmpl MT / 25.75 kmpl AMT",
      emissionStandard: "BS6",
      transmissionType: "5-speed Manual / 5-speed AMT",
      fuelType: "Petrol",
      fuelTank: "37 L",
      frontBrake: "Ventilated Disc",
      rearBrake: "Drum",
      frontSuspension: "MacPherson Strut",
      rearSuspension: "Torsion Beam",
      frontTyre: "165/80 R14 or 185/65 R15",
      rearTyre: "165/80 R14 or 185/65 R15",
      length: "3860 mm",
      width: "1735 mm",
      height: "1520 mm",
      wheelbase: "2450 mm",
      groundClearance: "163 mm",
      kerbWeight: "920-925 kg",
      seatCapacity: 5
    }
  },
  {
    brand: "Maruti Suzuki",
    model: "Baleno",
    data: {
      engineCapacity: "1197 cc",
      engineType: "Z12 Petrol",
      numberOfCylinders: 3,
      maxPower: "82.93 PS @ 5700 rpm",
      maxTorque: "112.4 Nm @ 4500 rpm",
      mileage: "23.80-24.77 kmpl",
      transmissionType: "5-speed Manual / 5-speed AMT",
      fuelType: "Petrol",
      fuelTank: "37 L",
      frontBrake: "Disc",
      rearBrake: "Drum",
      frontSuspension: "MacPherson Strut",
      rearSuspension: "Torsion Beam",
      frontTyre: "185/65 R15 or 195/55 R16",
      rearTyre: "185/65 R15 or 195/55 R16",
      length: "3990 mm",
      width: "1745 mm",
      height: "1530 mm",
      wheelbase: "2520 mm",
      kerbWeight: "950-990 kg",
      seatCapacity: 5
    }
  },
  {
    brand: "Maruti Suzuki",
    model: "Dzire",
    data: {
      engineCapacity: "1197 cc",
      engineType: "Z12E Petrol",
      numberOfCylinders: 3,
      maxPower: "82.93 PS @ 5700 rpm",
      maxTorque: "111.7 Nm @ 4300 rpm",
      mileage: "25.15 kmpl MT / 26.13 kmpl AMT",
      emissionStandard: "BS6",
      transmissionType: "5-speed Manual / 5-speed AMT",
      fuelType: "Petrol",
      fuelTank: "37 L",
      frontBrake: "Ventilated Disc",
      rearBrake: "Drum",
      frontSuspension: "MacPherson Strut",
      rearSuspension: "Torsion Beam",
      frontTyre: "165/80 R14 or 185/65 R15",
      rearTyre: "165/80 R14 or 185/65 R15",
      length: "3995 mm",
      width: "1735 mm",
      height: "1525 mm",
      wheelbase: "2450 mm",
      groundClearance: "163 mm",
      kerbWeight: "920-960 kg",
      seatCapacity: 5
    }
  },
  {
    brand: "Maruti Suzuki",
    model: "Fronx",
    data: {
      engineCapacity: "1197 cc",
      engineType: "1.2L Dual Jet Dual VVT Petrol",
      numberOfCylinders: 4,
      maxPower: "89.73 PS @ 6000 rpm",
      maxTorque: "113 Nm @ 4400 rpm",
      mileage: "21.79 kmpl MT / 22.89 kmpl AMT",
      emissionStandard: "BS6",
      transmissionType: "5-speed Manual / 5-speed AMT",
      fuelType: "Petrol",
      fuelTank: "37 L",
      length: "3995 mm",
      width: "1765 mm",
      height: "1550 mm",
      wheelbase: "2520 mm",
      seatCapacity: 5
    }
  },
  {
    brand: "Maruti Suzuki",
    model: "Brezza",
    data: {
      engineCapacity: "1462 cc",
      engineType: "K15C Smart Hybrid Petrol",
      numberOfCylinders: 4,
      maxPower: "103.1 PS @ 6000 rpm",
      maxTorque: "139 Nm @ 4300 rpm",
      mileage: "17.80-19.89 kmpl",
      emissionStandard: "BS6",
      transmissionType: "5-speed Manual / 6-speed Automatic",
      fuelType: "Petrol",
      fuelTank: "48 L",
      frontBrake: "Ventilated Disc",
      rearBrake: "Drum",
      frontSuspension: "MacPherson Strut & Coil",
      rearSuspension: "Torsion Beam & Coil Spring",
      frontTyre: "215/60 R16",
      rearTyre: "215/60 R16",
      length: "3995 mm",
      width: "1790 mm",
      height: "1685 mm",
      wheelbase: "2500 mm",
      seatCapacity: 5
    }
  }
];

async function main() {
  console.log("Starting vehicle specification import...");

  let added = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of specifications) {
    const brand = await prisma.brand.findUnique({
      where: { name: item.brand }
    });

    if (!brand) {
      console.log(`Brand not found: ${item.brand}`);
      skipped++;
      continue;
    }

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        brandId: brand.id,
        model: item.model
      }
    });

    if (!vehicle) {
      console.log(`Vehicle not found: ${item.model}`);
      skipped++;
      continue;
    }

    const existing = await prisma.vehicleSpecification.findUnique({
      where: { vehicleId: vehicle.id }
    });

    await prisma.vehicleSpecification.upsert({
      where: { vehicleId: vehicle.id },
      update: item.data,
      create: {
        vehicleId: vehicle.id,
        ...item.data
      }
    });

    if (existing) {
      updated++;
      console.log(`Updated: ${item.model}`);
    } else {
      added++;
      console.log(`Added: ${item.model}`);
    }
  }

  console.log("\n========== SPECIFICATION SUMMARY ==========");
  console.log(`Total: ${specifications.length}`);
  console.log(`Added: ${added}`);
  console.log(`Updated: ${updated}`);
  console.log(`Skipped: ${skipped}`);
}

main()
  .catch((error) => {
    console.error("Specification import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
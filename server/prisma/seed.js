import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const vehicles = [
  // CARS
  { brand: "Maruti Suzuki", model: "Swift", category: "car", fuelType: "Petrol", transmission: "Manual", price: 584000 },
  { brand: "Maruti Suzuki", model: "Baleno", category: "car", fuelType: "Petrol", transmission: "Manual", price: 599000 },
  { brand: "Maruti Suzuki", model: "Dzire", category: "car", fuelType: "Petrol", transmission: "Manual", price: 634000 },
  { brand: "Maruti Suzuki", model: "Fronx", category: "car", fuelType: "Petrol", transmission: "Manual", price: 695000 },
  { brand: "Maruti Suzuki", model: "Brezza", category: "car", fuelType: "Petrol", transmission: "Manual", price: 755000 },
  { brand: "Maruti Suzuki", model: "Wagon R", category: "car", fuelType: "Petrol", transmission: "Manual", price: 499000 },
  { brand: "Tata", model: "Punch", category: "car", fuelType: "Petrol", transmission: "Manual", price: 580000 },
  { brand: "Tata", model: "Nexon", category: "car", fuelType: "Petrol", transmission: "Manual", price: 745000 },
  { brand: "Tata", model: "Tiago", category: "car", fuelType: "Petrol", transmission: "Manual", price: 480000 },
  { brand: "Tata", model: "Altroz", category: "car", fuelType: "Petrol", transmission: "Manual", price: 600000 },
  { brand: "Hyundai", model: "Creta", category: "car", fuelType: "Petrol", transmission: "Manual", price: 1096000 },
  { brand: "Hyundai", model: "Venue", category: "car", fuelType: "Petrol", transmission: "Manual", price: 800000 },
  { brand: "Hyundai", model: "i20", category: "car", fuelType: "Petrol", transmission: "Manual", price: 600000 },
  { brand: "Hyundai", model: "Exter", category: "car", fuelType: "Petrol", transmission: "Manual", price: 581000 },
  { brand: "Mahindra", model: "Scorpio N", category: "car", fuelType: "Petrol", transmission: "Manual", price: 1369000 },
  { brand: "Mahindra", model: "Thar Roxx", category: "car", fuelType: "Petrol", transmission: "Manual", price: 1252000 },
  { brand: "Mahindra", model: "XUV 3XO", category: "car", fuelType: "Petrol", transmission: "Manual", price: 779000 },
  { brand: "Maruti Suzuki", model: "Ertiga", category: "car", fuelType: "Petrol", transmission: "Manual", price: 895000 },
  { brand: "Maruti Suzuki", model: "Grand Vitara", category: "car", fuelType: "Petrol", transmission: "Manual", price: 1077000 },
  { brand: "Toyota", model: "Innova Crysta", category: "car", fuelType: "Diesel", transmission: "Manual", price: 1972000 },

  // BIKES
  { brand: "Hero MotoCorp", model: "Splendor Plus", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 77751 },
  { brand: "Hero MotoCorp", model: "HF Deluxe", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 58719 },
  { brand: "Honda", model: "Shine 125", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 84369 },
  { brand: "Honda", model: "SP 125", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 91370 },
  { brand: "Bajaj", model: "Pulsar 125", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 91421 },
  { brand: "Bajaj", model: "Pulsar NS200", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 139000 },
  { brand: "TVS", model: "Apache RTR 160 4V", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 116000 },
  { brand: "TVS", model: "Raider 125", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 86937 },
  { brand: "Hero MotoCorp", model: "Glamour X 125", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 82967 },
  { brand: "Honda", model: "Unicorn", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 116000 },
  { brand: "Royal Enfield", model: "Classic 350", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 182658 },
  { brand: "Royal Enfield", model: "Hunter 350", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 138000 },
  { brand: "Royal Enfield", model: "Meteor 350", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 195762 },
  { brand: "Yamaha", model: "R15 V4", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 176000 },
  { brand: "Yamaha", model: "MT-15 V2", category: "bike", fuelType: "Petrol", transmission: "Manual", price: 158200 },

  // SCOOTERS
  { brand: "Honda", model: "Activa 6G", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 78962 },
  { brand: "Honda", model: "Activa 125", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 92804 },
  { brand: "TVS", model: "Jupiter 110", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 74400 },
  { brand: "TVS", model: "Jupiter 125", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 86000 },
  { brand: "Suzuki", model: "Access 125", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 83086 },
  { brand: "TVS", model: "Ntorq 125", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 91056 },
  { brand: "Suzuki", model: "Burgman Street", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 98000 },
  { brand: "Suzuki", model: "Avenis", category: "scooter", fuelType: "Petrol", transmission: "Automatic", price: 92000 },

  // ELECTRIC VEHICLES
  { brand: "Tata", model: "Nexon EV", category: "car", fuelType: "Electric", transmission: "Automatic", price: 1249000 },
  { brand: "Tata", model: "Punch EV", category: "car", fuelType: "Electric", transmission: "Automatic", price: 989000 },
  { brand: "Tata", model: "Tiago EV", category: "car", fuelType: "Electric", transmission: "Automatic", price: 799000 },
  { brand: "MG", model: "Comet EV", category: "car", fuelType: "Electric", transmission: "Automatic", price: 790000 },
  { brand: "MG", model: "Windsor EV", category: "car", fuelType: "Electric", transmission: "Automatic", price: 1485000 },
  { brand: "Ather", model: "Rizta", category: "scooter", fuelType: "Electric", transmission: "Automatic", price: 109000 },
  { brand: "TVS", model: "iQube", category: "scooter", fuelType: "Electric", transmission: "Automatic", price: 122000 }
];

async function main() {
  console.log("Starting AutoVerse bulk import...");

  let added = 0;
  let skipped = 0;

  for (const item of vehicles) {
    const brand = await prisma.brand.upsert({
      where: { name: item.brand },
      update: {},
      create: {
        name: item.brand,
        country: "India"
      }
    });

    const existing = await prisma.vehicle.findFirst({
      where: {
        brandId: brand.id,
        model: item.model,
        category: item.category
      }
    });

    if (existing) {
      console.log(`Skipped existing: ${item.brand} ${item.model}`);
      skipped++;
      continue;
    }

    await prisma.vehicle.create({
      data: {
        brandId: brand.id,
        model: item.model,
        category: item.category,
        fuelType: item.fuelType,
        transmission: item.transmission,
        price: item.price,
        description: `${item.brand} ${item.model} - Vehicle catalog entry for AutoVerse India.`,
        status: "available"
      }
    });

    console.log(`Added: ${item.brand} ${item.model}`);
    added++;
  }

  console.log("\n========== IMPORT SUMMARY ==========");
  console.log(`Total records: ${vehicles.length}`);
  console.log(`Added: ${added}`);
  console.log(`Skipped: ${skipped}`);
  console.log("Bulk import completed!");
}

main()
  .catch((error) => {
    console.error("Bulk import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
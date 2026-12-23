import "dotenv/config";
import prisma from "./config/prisma.js";

async function testDatabase() {
  try {
    await prisma.$connect();
    console.log("MySQL Connected Successfully!");

    const brands = await prisma.brand.findMany();
    console.log("Available Brands:", brands);
  } catch (error) {
    console.error("MySQL Connection Failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();
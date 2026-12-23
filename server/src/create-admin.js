import "dotenv/config";
import prisma from "./config/prisma.js";
import bcrypt from "bcryptjs";

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required.");
    }

    if (password.length < 12) {
      throw new Error("Admin password must be at least 12 characters.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.admin.upsert({
      where: { email },
      update: {
        name,
        passwordHash,
        isActive: true
      },
      create: {
        name,
        email,
        passwordHash,
        isActive: true
      }
    });

    console.log("Admin account created/updated successfully.");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createAdmin();
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import prisma from "./config/prisma.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import brandRoutes from "./routes/brandRoutes.js";
import specificationRoutes from "./routes/specificationRoutes.js";
import imageRoutes from "./routes/imageRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import priceHistoryRoutes from "./routes/priceHistoryRoutes.js";
import dealerRoutes from "./routes/dealerRoutes.js";
import testDriveRoutes from "./routes/testDriveRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import { requireAdmin } from "./middleware/adminAuth.js";


dotenv.config();

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }

      // Allow configured frontend URLs
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow AutoVerse Vercel deployments
      try {
        const hostname = new URL(origin).hostname;

        if (
          hostname.endsWith(".vercel.app") &&
          hostname.startsWith("autoverse-india")
        ) {
          return callback(null, true);
        }

        // Allow local development
        if (
          hostname === "localhost" ||
          hostname === "127.0.0.1"
        ) {
          return callback(null, true);
        }
      } catch (error) {
        return callback(null, false);
      }

      return callback(null, false);
    },
    optionsSuccessStatus: 204,
  })
);

app.use(express.json());

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/specifications", specificationRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/price-history", priceHistoryRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dealers", dealerRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/test-drives", testDriveRoutes);

app.get("/api/admin/test", requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Admin authentication working!",
    admin: req.admin
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to AutoVerse India API",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AutoVerse Backend is Working!",
    database: "MySQL + Prisma",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("MySQL Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    process.exit(1);
  }
};

startServer();
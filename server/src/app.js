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

// ========================================
// CORS CONFIGURATION
// ========================================

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without origin
      if (!origin) {
        return callback(null, true);
      }

      const isAllowed =
        allowedOrigins.includes(origin) ||
        /^https:\/\/autoverse-india.*\.vercel\.app$/.test(origin) ||
        /^http:\/\/localhost(:\d+)?$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);

      console.log("CORS Origin:", origin);
      console.log("CORS Allowed:", isAllowed);

      if (isAllowed) {
        return callback(null, true);
      }

      return callback(new Error("CORS: Origin not allowed"));
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    optionsSuccessStatus: 204,
  })
);

// ========================================
// MIDDLEWARE
// ========================================

app.use(helmet());
app.use(express.json());

// ========================================
// API ROUTES
// ========================================

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/specifications", specificationRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/price-history", priceHistoryRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dealers", dealerRoutes);
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/test-drives", testDriveRoutes);

// ========================================
// ADMIN TEST ROUTE
// ========================================

app.get("/api/admin/test", requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Admin authentication working!",
    admin: req.admin,
  });
});

// ========================================
// HOME ROUTE
// ========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to AutoVerse India API",
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AutoVerse Backend is Working!",
    database: "MySQL + Prisma",
  });
});

// ========================================
// SERVER START
// ========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("MySQL Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`AutoVerse API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    process.exit(1);
  }
};

startServer();
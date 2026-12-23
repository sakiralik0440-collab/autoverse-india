import express from "express";

import {
  getAllVehicles,
  createVehicle,
  getSingleVehicle,
  updateVehicle,
  deleteVehicle
} from "../controllers/vehicleController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC ROUTES
// Anyone can view vehicles
router.get("/", getAllVehicles);
router.get("/:id", getSingleVehicle);

// ADMIN-ONLY ROUTES
// Valid JWT token required
router.post("/", requireAdmin, createVehicle);
router.put("/:id", requireAdmin, updateVehicle);
router.delete("/:id", requireAdmin, deleteVehicle);

export default router;


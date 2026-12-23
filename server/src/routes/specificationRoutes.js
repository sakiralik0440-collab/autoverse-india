import express from "express";

import {
  createSpecification,
  getAllSpecifications,
  getSpecificationByVehicle,
  updateSpecification,
  deleteSpecification,
} from "../controllers/specificationController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// ADMIN ONLY: Get all specifications
router.get("/", requireAdmin, getAllSpecifications);

// PUBLIC: Get specifications by vehicle ID
router.get("/:vehicleId", getSpecificationByVehicle);

// ADMIN ONLY: Create specification
router.post("/", requireAdmin, createSpecification);

// ADMIN ONLY: Update specification
router.put("/:vehicleId", requireAdmin, updateSpecification);

// ADMIN ONLY: Delete specification
router.delete("/:vehicleId", requireAdmin, deleteSpecification);

export default router;
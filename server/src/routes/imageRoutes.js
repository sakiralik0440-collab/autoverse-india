
import express from "express";

import {
  addVehicleImage,
  getVehicleImages,
  updateVehicleImage,
  deleteVehicleImage,
  setPrimaryImage,
  uploadVehicleImage
} from "../controllers/imageController.js";

import upload from "../middleware/upload.js";
import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC: View vehicle images
router.get("/:vehicleId", getVehicleImages);

// ADMIN ONLY: Add image record
router.post("/", requireAdmin, addVehicleImage);

// ADMIN ONLY: Update image
router.put("/:id", requireAdmin, updateVehicleImage);

// ADMIN ONLY: Delete image
router.delete("/:id", requireAdmin, deleteVehicleImage);

// ADMIN ONLY: Set primary image
router.patch("/:id/primary", requireAdmin, setPrimaryImage);

// ADMIN ONLY: Upload image to Cloudinary
router.post(
  "/upload",
  requireAdmin,
  upload.single("image"),
  uploadVehicleImage
);

export default router;

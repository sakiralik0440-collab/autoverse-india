import express from "express";

import {
  createBrand,
  getAllBrands,
  getSingleBrand,
  updateBrand,
  deleteBrand,
} from "../controllers/brandController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC: View brands
router.get("/", getAllBrands);
router.get("/:id", getSingleBrand);

// ADMIN ONLY: Manage brands
router.post("/", requireAdmin, createBrand);
router.put("/:id", requireAdmin, updateBrand);
router.delete("/:id", requireAdmin, deleteBrand);

export default router;
import express from "express";

import {
  getAllDealers,
  getSingleDealer,
  createDealer,
  updateDealer,
  deleteDealer,
} from "../controllers/dealerController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC: Get all dealers
router.get("/", getAllDealers);

// PUBLIC: Get single dealer
router.get("/:id", getSingleDealer);

// ADMIN ONLY: Create dealer
router.post("/", requireAdmin, createDealer);

// ADMIN ONLY: Update dealer
router.put("/:id", requireAdmin, updateDealer);

// ADMIN ONLY: Delete dealer
router.delete("/:id", requireAdmin, deleteDealer);

export default router;
import express from "express";
import {
  createTestDriveRequest,
  getAllTestDriveRequests,
  getSingleTestDriveRequest,
  updateTestDriveStatus,
  deleteTestDriveRequest,
  trackTestDriveBooking,
  cancelTestDriveBooking,
} from "../controllers/testDriveController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

// PUBLIC ROUTES
router.post("/book", createTestDriveRequest);
router.post("/track", trackTestDriveBooking);
router.post("/cancel", cancelTestDriveBooking);

// ADMIN ROUTES
router.get("/", requireAdmin, getAllTestDriveRequests);
router.get("/:id", requireAdmin, getSingleTestDriveRequest);
router.put("/:id/status", requireAdmin, updateTestDriveStatus);
router.delete("/:id", requireAdmin, deleteTestDriveRequest);

export default router;

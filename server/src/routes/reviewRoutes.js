import express from "express";

import {
  addReview,
  getVehicleReviews
} from "../controllers/reviewController.js";

const router = express.Router();

// PUBLIC: Submit a review
router.post("/", addReview);

// PUBLIC: View vehicle reviews
router.get("/:vehicleId", getVehicleReviews);

export default router;
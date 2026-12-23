import express from "express";
import {
  getVehiclePriceHistory
} from "../controllers/priceHistoryController.js";

const router = express.Router();

// Public API: View vehicle price history
router.get("/:vehicleId", getVehiclePriceHistory);

export default router;
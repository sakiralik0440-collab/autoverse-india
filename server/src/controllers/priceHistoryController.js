import prisma from "../config/prisma.js";

// Get Vehicle Price History
export const getVehiclePriceHistory = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID."
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      select: {
        id: true,
        model: true,
        price: true
      }
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
    }

    const history = await prisma.vehiclePriceHistory.findMany({
      where: { vehicleId },
      orderBy: { recordedAt: "asc" }
    });

    const currentPrice = Number(vehicle.price);
    const previousPrice = history.length
      ? Number(history[history.length - 1].price)
      : null;

    const priceChange = previousPrice !== null
      ? currentPrice - previousPrice
      : null;

    const percentageChange =
      previousPrice !== null && previousPrice !== 0
        ? Number(((priceChange / previousPrice) * 100).toFixed(2))
        : null;

    res.status(200).json({
      success: true,
      vehicle: vehicle.model,
      currentPrice,
      previousPrice,
      priceChange,
      percentageChange,
      history
    });

  } catch (error) {
    console.error("Price History Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch price history."
    });
  }
};
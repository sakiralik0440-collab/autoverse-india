import prisma from "../config/prisma.js";

// Add Review
export const addReview = async (req, res) => {
  try {
    const { vehicleId, name, rating, comment } = req.body;

    if (!vehicleId || !name || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    const parsedVehicleId = Number(vehicleId);
    const parsedRating = Number(rating);

    if (!Number.isInteger(parsedVehicleId) || parsedVehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID."
      });
    }

    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5."
      });
    }

    if (name.trim().length > 100 || comment.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Name or review is too long."
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: parsedVehicleId }
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found."
      });
    }

    const review = await prisma.review.create({
      data: {
        vehicleId: parsedVehicleId,
        name: name.trim(),
        rating: parsedRating,
        comment: comment.trim()
      }
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully!",
      review
    });

  } catch (error) {
    console.error("Add Review Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to submit review."
    });
  }
};

// Get Vehicle Reviews
export const getVehicleReviews = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID."
      });
    }

    const reviews = await prisma.review.findMany({
      where: { vehicleId },
      orderBy: { createdAt: "desc" }
    });

    const totalReviews = reviews.length;

    const averageRating = totalReviews
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
      : 0;

    res.status(200).json({
      success: true,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      reviews
    });

  } catch (error) {
    console.error("Get Reviews Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch reviews."
    });
  }
};
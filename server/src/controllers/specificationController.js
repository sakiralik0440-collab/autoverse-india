import prisma from "../config/prisma.js";

const specificationFields = [
  "engineCapacity",
  "maxPower",
  "maxTorque",
  "mileage",
  "fuelTank",
  "coolingSystem",
  "frontBrake",
  "rearBrake",
  "abs",
  "frontTyre",
  "rearTyre",
  "kerbWeight",
  "seatHeight",
  "groundClearance",
];

const getSpecificationData = (body) => {
  const data = {};

  for (const field of specificationFields) {
    if (body[field] !== undefined) {
      data[field] = body[field] || null;
    }
  }

  return data;
};

// ADMIN: Get all vehicle specifications
export const getAllSpecifications = async (req, res) => {
  try {
    const specifications = await prisma.vehicleSpecification.findMany({
      include: {
        vehicle: {
          include: {
            brand: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: specifications.length,
      data: specifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add Vehicle Specifications
export const createSpecification = async (req, res) => {
  try {
    const vehicleId = Number(req.body.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid vehicle ID is required",
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    const existing = await prisma.vehicleSpecification.findUnique({
      where: { vehicleId },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Specifications already exist for this vehicle",
      });
    }

    const specification = await prisma.vehicleSpecification.create({
      data: {
        vehicleId,
        ...getSpecificationData(req.body),
      },
    });

    res.status(201).json({
      success: true,
      message: "Vehicle specifications added successfully",
      data: specification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Specifications by Vehicle ID
export const getSpecificationByVehicle = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
      });
    }

    const specification = await prisma.vehicleSpecification.findUnique({
      where: { vehicleId },
      include: {
        vehicle: {
          include: {
            brand: true,
          },
        },
      },
    });

    if (!specification) {
      return res.status(404).json({
        success: false,
        message: "Vehicle specifications not found",
      });
    }

    res.status(200).json({
      success: true,
      data: specification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Vehicle Specifications
export const updateSpecification = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
      });
    }

    const existing = await prisma.vehicleSpecification.findUnique({
      where: { vehicleId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Vehicle specifications not found",
      });
    }

    const specification = await prisma.vehicleSpecification.update({
      where: { vehicleId },
      data: getSpecificationData(req.body),
    });

    res.status(200).json({
      success: true,
      message: "Vehicle specifications updated successfully",
      data: specification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Vehicle Specifications
export const deleteSpecification = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
      });
    }

    const existing = await prisma.vehicleSpecification.findUnique({
      where: { vehicleId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Vehicle specifications not found",
      });
    }

    await prisma.vehicleSpecification.delete({
      where: { vehicleId },
    });

    res.status(200).json({
      success: true,
      message: "Vehicle specifications deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
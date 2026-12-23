import prisma from "../config/prisma.js";


// COMPLETE VEHICLE DETAILS
const vehicleDetailsInclude = {
  brand: true,
  specification: true,

  images: {
    orderBy: [
      { sortOrder: "asc" },
      { id: "asc" }
    ]
  },

  variants: {
    include: {
      specification: true
    }
  },
  colors: true,
  features: true,
  cityPrices: true,
  prosCons: true,

  reviews: {
    orderBy: {
      createdAt: "desc"
    }
  },

  priceHistory: {
    orderBy: {
      recordedAt: "desc"
    }
  }
};
// GET ALL VEHICLES + SEARCH + FILTER + PAGINATION + SORTING
export const getAllVehicles = async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      status,
      fuelType,
      transmission,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageLimit) ||
      currentPage < 1 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit",
      });
    }

    const allowedSortFields = [
      "price",
      "brand",
      "model",
      "launchYear",
      "createdAt",
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field",
      });
    }

    const sortOrder = order.toLowerCase();

    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        success: false,
        message: "Order must be asc or desc",
      });
    }

    const where = {};

    // Vehicle Status Filter
    if (status) {
      const allowedStatuses = [
        "upcoming",
        "available",
        "discontinued",
      ];

      const vehicleStatus = status.toLowerCase();

      if (!allowedStatuses.includes(vehicleStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid vehicle status",
        });
      }

      where.status = vehicleStatus;
    }

    // Search by brand or model
    if (search) {
      where.OR = [
        {
          model: {
            contains: search,
          },
        },
        {
          brand: {
            is: {
              name: {
                contains: search,
              },
            },
          },
        },
      ];
    }

    // Category filter
    if (category) {
      where.category = category.toLowerCase();
    }

    // Brand filter
    if (brand) {
      where.brand = {
        is: {
          name: {
            contains: brand,
          },
        },
      };
    }

    // Fuel type filter
    if (fuelType) {
      where.fuelType = fuelType.toLowerCase();
    }

    // Transmission filter
    if (transmission) {
      where.transmission = transmission.toLowerCase();
    }

    // Price filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);

        if (!Number.isFinite(min)) {
          return res.status(400).json({
            success: false,
            message: "Invalid minimum price",
          });
        }

        where.price.gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);

        if (!Number.isFinite(max)) {
          return res.status(400).json({
            success: false,
            message: "Invalid maximum price",
          });
        }

        where.price.lte = max;
      }
    }

    const skip = (currentPage - 1) * pageLimit;

    // Sorting
    const orderBy =
      sortBy === "brand"
        ? { brand: { name: sortOrder } }
        : { [sortBy]: sortOrder };

    // Fetch vehicles
    const [vehicles, totalVehicles] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          brand: true,
          specification: true,

          images: {
            where: {
              isPrimary: true
            },
            take: 1
          }
        },
        orderBy,
        skip,
        take: pageLimit,
      }),

      prisma.vehicle.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(totalVehicles / pageLimit);

    res.status(200).json({
      success: true,
      count: vehicles.length,
      totalVehicles,
      currentPage,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
      data: vehicles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE VEHICLE
// CREATE VEHICLE
export const createVehicle = async (req, res) => {
  try {
    const {
      brandId,
      model,
      category,
      fuelType,
      transmission,
      launchYear,
      price,
      description,
      status,
      expectedPrice,
    } = req.body;

    if (!brandId || !model?.trim() || !category || !fuelType || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required vehicle fields",
      });
    }

    const validStatuses = ["available", "upcoming", "discontinued"];

    const vehicleStatus = status || "available";

    if (!validStatuses.includes(vehicleStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle status",
      });
    }

    const numericPrice = Number(price);
    const numericExpectedPrice =
      expectedPrice === "" || expectedPrice === null || expectedPrice === undefined
        ? null
        : Number(expectedPrice);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle price",
      });
    }

    if (
      numericExpectedPrice !== null &&
      (!Number.isFinite(numericExpectedPrice) || numericExpectedPrice < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid expected price",
      });
    }

    const newVehicle = await prisma.vehicle.create({
      data: {
        brandId: Number(brandId),
        model: model.trim(),
        category: category.toLowerCase(),
        fuelType: fuelType.toLowerCase(),
        transmission: transmission?.toLowerCase() || null,
        launchYear: launchYear ? Number(launchYear) : null,
        price: numericPrice,
        expectedPrice: numericExpectedPrice,
        description: description || null,
        status: vehicleStatus,
      },
      include: {
        brand: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Vehicle added successfully",
      data: newVehicle,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE VEHICLE
// GET COMPLETE SINGLE VEHICLE DETAILS
export const getSingleVehicle = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: vehicleDetailsInclude
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Complete vehicle details fetched successfully",
      data: vehicle
    });

  } catch (error) {
    console.error("Vehicle Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch vehicle details",
      error: error.message
    });
  }
};
// UPDATE VEHICLE
export const updateVehicle = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
      });
    }

    const {
      brandId,
      model,
      category,
      fuelType,
      transmission,
      launchYear,
      price,
      expectedPrice,
      description,
      status,
    } = req.body;

    const data = {};

    if (brandId !== undefined) {
      const numericBrandId = Number(brandId);

      if (!Number.isInteger(numericBrandId) || numericBrandId < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid brand ID",
        });
      }

      data.brandId = numericBrandId;
    }

    if (model !== undefined) {
      if (!model.trim()) {
        return res.status(400).json({
          success: false,
          message: "Model name is required",
        });
      }
      data.model = model.trim();
    }

    if (category !== undefined) {
      data.category = category.toLowerCase();
    }

    if (fuelType !== undefined) {
      data.fuelType = fuelType.toLowerCase();
    }

    if (transmission !== undefined) {
      data.transmission = transmission?.toLowerCase() || null;
    }

    if (launchYear !== undefined) {
      data.launchYear =
        launchYear === null || launchYear === ""
          ? null
          : Number(launchYear);
    }

    if (price !== undefined) {
      const numericPrice = Number(price);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid vehicle price",
        });
      }

      data.price = numericPrice;
    }

    if (expectedPrice !== undefined) {
      if (expectedPrice === null || expectedPrice === "") {
        data.expectedPrice = null;
      } else {
        const numericExpectedPrice = Number(expectedPrice);

        if (
          !Number.isFinite(numericExpectedPrice) ||
          numericExpectedPrice < 0
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid expected price",
          });
        }

        data.expectedPrice = numericExpectedPrice;
      }
    }

    if (description !== undefined) {
      data.description = description || null;
    }

    if (status !== undefined) {
      const validStatuses = [
        "available",
        "upcoming",
        "discontinued",
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid vehicle status",
        });
      }

      data.status = status;
    }

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data,
      include: {
        brand: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      data: updatedVehicle,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE VEHICLE
export const deleteVehicle = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
      });
    }

    await prisma.vehicle.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
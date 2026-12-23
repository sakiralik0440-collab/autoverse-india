import prisma from "../config/prisma.js";

// ALLOWED DEALER FIELDS
const allowedFields = [
  "name",
  "brandName",
  "city",
  "state",
  "address",
  "phone",
  "email",
  "website",
];

// GET ALL DEALERS
export const getAllDealers = async (req, res) => {
  try {
    const { city, brandName } = req.query;

    const where = {};

    if (city) {
      where.city = {
        contains: city.trim(),
      };
    }

    if (brandName) {
      where.brandName = {
        contains: brandName.trim(),
      };
    }

    const dealers = await prisma.dealer.findMany({
      where,
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      count: dealers.length,
      data: dealers,
    });
  } catch (error) {
    console.error("Get Dealers Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch dealers.",
    });
  }
};

// GET SINGLE DEALER
export const getSingleDealer = async (req, res) => {
  try {
    const dealerId = Number(req.params.id);

    if (!Number.isInteger(dealerId) || dealerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid dealer ID.",
      });
    }

    const dealer = await prisma.dealer.findUnique({
      where: { id: dealerId },
    });

    if (!dealer) {
      return res.status(404).json({
        success: false,
        message: "Dealer not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: dealer,
    });
  } catch (error) {
    console.error("Get Dealer Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch dealer.",
    });
  }
};

// CREATE DEALER
export const createDealer = async (req, res) => {
  try {
    const {
      name,
      city,
      state,
      address,
      phone,
    } = req.body;

    if (!name?.trim() || !city?.trim() || !state?.trim() ||
        !address?.trim() || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, city, state, address and phone are required.",
      });
    }

    const dealerData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        dealerData[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim() || null
            : req.body[field];
      }
    });

    const dealer = await prisma.dealer.create({
      data: dealerData,
    });

    res.status(201).json({
      success: true,
      message: "Dealer created successfully.",
      data: dealer,
    });
  } catch (error) {
    console.error("Create Dealer Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create dealer.",
    });
  }
};

// UPDATE DEALER
export const updateDealer = async (req, res) => {
  try {
    const dealerId = Number(req.params.id);

    if (!Number.isInteger(dealerId) || dealerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid dealer ID.",
      });
    }

    const existingDealer = await prisma.dealer.findUnique({
      where: { id: dealerId },
    });

    if (!existingDealer) {
      return res.status(404).json({
        success: false,
        message: "Dealer not found.",
      });
    }

    const dealerData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        dealerData[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim() || null
            : req.body[field];
      }
    });

    if (Object.keys(dealerData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const dealer = await prisma.dealer.update({
      where: { id: dealerId },
      data: dealerData,
    });

    res.status(200).json({
      success: true,
      message: "Dealer updated successfully.",
      data: dealer,
    });
  } catch (error) {
    console.error("Update Dealer Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update dealer.",
    });
  }
};

// DELETE DEALER
export const deleteDealer = async (req, res) => {
  try {
    const dealerId = Number(req.params.id);

    if (!Number.isInteger(dealerId) || dealerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid dealer ID.",
      });
    }

    const existingDealer = await prisma.dealer.findUnique({
      where: { id: dealerId },
    });

    if (!existingDealer) {
      return res.status(404).json({
        success: false,
        message: "Dealer not found.",
      });
    }

    await prisma.dealer.delete({
      where: { id: dealerId },
    });

    res.status(200).json({
      success: true,
      message: "Dealer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Dealer Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete dealer. It may have related test drive requests.",
    });
  }
};
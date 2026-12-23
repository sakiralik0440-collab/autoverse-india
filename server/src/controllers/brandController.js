import prisma from "../config/prisma.js";

// CREATE BRAND
export const createBrand = async (req, res) => {
  try {
    const { name, country, logo } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Brand name is required",
      });
    }

    const brand = await prisma.brand.create({
      data: {
        name: name.trim(),
        country,
        logo,
      },
    });

    res.status(201).json({
      success: true,
      message: "Brand created successfully",
      data: brand,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL BRANDS
export const getAllBrands = async (req, res) => {
  try {
    const brands = await prisma.brand.findMany({
      include: {
        vehicles: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      count: brands.length,
      data: brands,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE BRAND
export const getSingleBrand = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    const brand = await prisma.brand.findUnique({
      where: { id },
      include: {
        vehicles: true,
      },
    });

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    res.status(200).json({
      success: true,
      data: brand,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE BRAND
export const updateBrand = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    const { name, country, logo } = req.body;
    const data = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Brand name cannot be empty",
        });
      }
      data.name = name.trim();
    }

    if (country !== undefined) data.country = country;
    if (logo !== undefined) data.logo = logo;

    const brand = await prisma.brand.update({
      where: { id },
      data,
    });

    res.status(200).json({
      success: true,
      message: "Brand updated successfully",
      data: brand,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE BRAND
export const deleteBrand = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID",
      });
    }

    await prisma.brand.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Brand deleted successfully",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Brand not found",
      });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        success: false,
        message: "Cannot delete brand because vehicles are linked to it",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
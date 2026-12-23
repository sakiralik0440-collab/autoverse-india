import prisma from "../config/prisma.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

const ALLOWED_IMAGE_TYPES = [
  "exterior",
  "interior",
  "engine",
  "other"
];

const isValidId = (id) =>
  Number.isInteger(id) && id > 0;

const parseBoolean = (value) =>
  value === true || value === "true";

const isValidImageUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

// ADD IMAGE URL
export const addVehicleImage = async (req, res) => {
  try {
    const {
      vehicleId,
      imageUrl,
      imageType,
      title,
      isPrimary,
      sortOrder,
      viewAngle
    } = req.body;

    const id = Number(vehicleId);

    if (!isValidId(id) || !imageUrl?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid vehicle ID and image URL are required"
      });
    }

    if (!isValidImageUrl(imageUrl.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid image URL"
      });
    }

    if (!ALLOWED_IMAGE_TYPES.includes(imageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type"
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    const order = sortOrder === undefined ? 0 : Number(sortOrder);

    if (!Number.isInteger(order) || order < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort order"
      });
    }

    const makePrimary = parseBoolean(isPrimary);

    const image = await prisma.$transaction(async (tx) => {
      if (makePrimary) {
        await tx.vehicleImage.updateMany({
          where: { vehicleId: id },
          data: { isPrimary: false }
        });
      }

      return tx.vehicleImage.create({
        data: {
          vehicleId: id,
          imageUrl: imageUrl.trim(),
          imageType,
          title: title?.trim() || null,
          isPrimary: makePrimary,
          sortOrder: order,
          viewAngle: viewAngle?.trim() || null
        }
      });
    });

    return res.status(201).json({
      success: true,
      message: "Vehicle image added successfully",
      data: image
    });

  } catch (error) {
    console.error("Add Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add vehicle image"
    });
  }
};


// GET VEHICLE IMAGES
export const getVehicleImages = async (req, res) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!isValidId(vehicleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    const images = await prisma.vehicleImage.findMany({
      where: { vehicleId },
      orderBy: [
        { sortOrder: "asc" },
        { id: "asc" }
      ]
    });

    return res.status(200).json({
      success: true,
      count: images.length,
      data: images
    });

  } catch (error) {
    console.error("Get Images Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch vehicle images"
    });
  }
};


// UPDATE IMAGE DETAILS
export const updateVehicleImage = async (req, res) => {
  try {
    const imageId = Number(req.params.id);

    if (!isValidId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID"
      });
    }

    const existingImage = await prisma.vehicleImage.findUnique({
      where: { id: imageId }
    });

    if (!existingImage) {
      return res.status(404).json({
        success: false,
        message: "Vehicle image not found"
      });
    }

    const {
      title,
      imageType,
      sortOrder,
      viewAngle,
      isPrimary
    } = req.body;

    const data = {};

    if (title !== undefined) {
      data.title = title?.trim() || null;
    }

    if (imageType !== undefined) {
      if (!ALLOWED_IMAGE_TYPES.includes(imageType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid image type"
        });
      }

      data.imageType = imageType;
    }

    if (sortOrder !== undefined) {
      const order = Number(sortOrder);

      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid sort order"
        });
      }

      data.sortOrder = order;
    }

    if (viewAngle !== undefined) {
      data.viewAngle = viewAngle?.trim() || null;
    }

    if (isPrimary !== undefined) {
      data.isPrimary = parseBoolean(isPrimary);
    }

    const updatedImage = await prisma.$transaction(async (tx) => {
      if (data.isPrimary === true) {
        await tx.vehicleImage.updateMany({
          where: {
            vehicleId: existingImage.vehicleId
          },
          data: { isPrimary: false }
        });
      }

      return tx.vehicleImage.update({
        where: { id: imageId },
        data
      });
    });

    return res.status(200).json({
      success: true,
      message: "Vehicle image updated successfully",
      data: updatedImage
    });

  } catch (error) {
    console.error("Update Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update vehicle image"
    });
  }
};


// DELETE VEHICLE IMAGE
export const deleteVehicleImage = async (req, res) => {
  try {
    const imageId = Number(req.params.id);

    if (!isValidId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID"
      });
    }

    const image = await prisma.vehicleImage.findUnique({
      where: { id: imageId }
    });

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Vehicle image not found"
      });
    }

    // Delete database record first
    await prisma.vehicleImage.delete({
      where: { id: imageId }
    });

    // Delete Cloudinary asset if available
    if (image.cloudinaryPublicId) {
      try {
        await cloudinary.uploader.destroy(
          image.cloudinaryPublicId,
          { resource_type: "image" }
        );
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary deletion failed:",
          cloudinaryError
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Vehicle image deleted successfully"
    });

  } catch (error) {
    console.error("Delete Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete vehicle image"
    });
  }
};


// SET PRIMARY IMAGE
export const setPrimaryImage = async (req, res) => {
  try {
    const imageId = Number(req.params.id);

    if (!isValidId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID"
      });
    }

    const image = await prisma.vehicleImage.findUnique({
      where: { id: imageId }
    });

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Vehicle image not found"
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.vehicleImage.updateMany({
        where: { vehicleId: image.vehicleId },
        data: { isPrimary: false }
      });

      await tx.vehicleImage.update({
        where: { id: imageId },
        data: { isPrimary: true }
      });
    });

    return res.status(200).json({
      success: true,
      message: "Primary image updated successfully"
    });

  } catch (error) {
    console.error("Set Primary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to set primary image"
    });
  }
};


// UPLOAD IMAGE TO CLOUDINARY
export const uploadVehicleImage = async (req, res) => {
  let uploadedFile;

  try {
    const vehicleId = Number(req.body.vehicleId);

    const imageType = req.body.imageType
      ?.trim()
      .toLowerCase();

    const title = req.body.title?.trim();

    const isPrimary = parseBoolean(req.body.isPrimary);

    const sortOrder =
      req.body.sortOrder === undefined
        ? 0
        : Number(req.body.sortOrder);

    const viewAngle = req.body.viewAngle?.trim();

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image"
      });
    }

    if (!isValidId(vehicleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    if (!ALLOWED_IMAGE_TYPES.includes(imageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type"
      });
    }

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort order"
      });
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId }
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    uploadedFile = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "autoverse/vehicles",
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(stream);
    });

    const image = await prisma.$transaction(async (tx) => {
      if (isPrimary) {
        await tx.vehicleImage.updateMany({
          where: { vehicleId },
          data: { isPrimary: false }
        });
      }

      return tx.vehicleImage.create({
        data: {
          vehicleId,
          imageUrl: uploadedFile.secure_url,
          cloudinaryPublicId: uploadedFile.public_id,
          imageType,
          title: title || null,
          isPrimary,
          sortOrder,
          viewAngle: viewAngle || null
        }
      });
    });

    return res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: image
    });

  } catch (error) {
    console.error("Upload Image Error:", error);

    if (uploadedFile?.public_id) {
      try {
        await cloudinary.uploader.destroy(
          uploadedFile.public_id
        );
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to upload vehicle image"
    });
  }
};
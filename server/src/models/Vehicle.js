import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: true,
      trim: true
    },

    model: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      enum: ["car", "bike", "scooter", "ev"],
      required: true
    },

    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "cng", "electric", "hybrid"],
      required: true
    },

    transmission: {
      type: String,
      enum: ["manual", "automatic"],
      default: "manual"
    },

    launchYear: {
      type: Number
    },

    price: {
      type: Number,
      required: true
    },

    description: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

export default Vehicle;
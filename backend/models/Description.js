const mongoose = require("mongoose");

// ─── Description schema ─────────────────────────────────────────────────────
// Each description belongs to exactly one Seller (one-to-many: Seller -> Descriptions).
const descriptionSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seller",
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: [true, "productName is required"],
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: "",
    },
    tone: {
      type: String,
      enum: ["premium", "traditional", "health-focused"],
      default: "premium",
    },
    price: {
      type: String,
      trim: true,
      default: "",
    },
    keyIngredients: {
      type: String,
      required: [true, "keyIngredients is required"],
      trim: true,
    },
    weight: {
      type: String,
      required: [true, "weight is required"],
      trim: true,
    },
    features: {
      type: String,
      required: [true, "features is required"],
      trim: true,
    },
    rawNotes: {
      type: String,
      trim: true,
      default: "",
    },
    generatedDescription: {
      type: String,
      default: "",
    },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

module.exports = mongoose.model("Description", descriptionSchema);
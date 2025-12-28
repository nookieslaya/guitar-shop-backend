const mongoose = require("mongoose");

const PickupSchema = new mongoose.Schema(
  {
    position: { type: String, trim: true },
    type: { type: String, trim: true },
    model: { type: String, trim: true },
  },
  { _id: false }
);

const GuitarSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    series: { type: String, trim: true },
    type: {
      type: String,
      required: true,
      enum: ["electric", "acoustic", "bass", "classical", "ukulele", "other"],
    },
    condition: {
      type: String,
      enum: ["new", "used", "b-stock"],
      default: "new",
    },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "PLN", trim: true },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, trim: true },
    description: { type: String, trim: true },
    images: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    specs: {
      body: {
        shape: { type: String, trim: true },
        wood: { type: String, trim: true },
        topWood: { type: String, trim: true },
        finish: { type: String, trim: true },
        color: { type: String, trim: true },
      },
      neck: {
        wood: { type: String, trim: true },
        profile: { type: String, trim: true },
        scaleLength: { type: Number, min: 0 },
        fretCount: { type: Number, min: 0 },
        fretboardWood: { type: String, trim: true },
        radius: { type: Number, min: 0 },
        nutWidth: { type: Number, min: 0 },
      },
      hardware: {
        bridge: { type: String, trim: true },
        tuners: { type: String, trim: true },
        pickupConfiguration: { type: String, trim: true },
      },
      electronics: {
        pickups: [PickupSchema],
        controls: { type: String, trim: true },
      },
      strings: {
        count: { type: Number, min: 0 },
        gauge: { type: String, trim: true },
        brand: { type: String, trim: true },
      },
      dimensions: {
        weightKg: { type: Number, min: 0 },
        lengthMm: { type: Number, min: 0 },
        widthMm: { type: Number, min: 0 },
        depthMm: { type: Number, min: 0 },
      },
      misc: {
        leftHanded: { type: Boolean, default: false },
        countryOfOrigin: { type: String, trim: true },
        year: { type: Number, min: 0 },
        serialNumber: { type: String, trim: true },
        includedAccessories: [{ type: String, trim: true }],
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Guitar", GuitarSchema);

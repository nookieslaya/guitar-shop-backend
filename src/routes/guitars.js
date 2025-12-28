const express = require("express");
const mongoose = require("mongoose");
const Guitar = require("../models/Guitar");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

function ensureObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  return next();
}

router.get("/", async (req, res, next) => {
  try {
    const { q, brand, type, minPrice, maxPrice, active } = req.query;

    const filters = {};
    if (brand) filters.brand = brand;
    if (type) filters.type = type;
    if (active !== undefined) filters.isActive = active === "true";
    if (minPrice || maxPrice) {
      filters.price = {};
      if (minPrice) filters.price.$gte = Number(minPrice);
      if (maxPrice) filters.price.$lte = Number(maxPrice);
    }
    if (q) {
      filters.$or = [
        { name: new RegExp(q, "i") },
        { brand: new RegExp(q, "i") },
        { model: new RegExp(q, "i") },
        { series: new RegExp(q, "i") },
      ];
    }

    const guitars = await Guitar.find(filters).sort({ createdAt: -1 });
    res.json(guitars);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", ensureObjectId, async (req, res, next) => {
  try {
    const guitar = await Guitar.findById(req.params.id);
    if (!guitar) {
      return res.status(404).json({ message: "Guitar not found" });
    }
    return res.json(guitar);
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const payload = req.body || {};
    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const brand = typeof payload.brand === "string" ? payload.brand.trim() : "";
    const model = typeof payload.model === "string" ? payload.model.trim() : "";
    const type = typeof payload.type === "string" ? payload.type.trim() : "";
    const priceValue =
      typeof payload.price === "number" ? payload.price : Number(payload.price);

    const missing = [];
    if (!name) missing.push("name");
    if (!brand) missing.push("brand");
    if (!model) missing.push("model");
    if (!type) missing.push("type");
    if (Number.isNaN(priceValue)) missing.push("price");

    if (missing.length > 0) {
      return res.status(400).json({
        message: "Missing required fields",
        missing,
      });
    }

    const guitar = await Guitar.create({
      ...payload,
      name,
      brand,
      model,
      type,
      price: priceValue,
    });
    return res.status(201).json(guitar);
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id", requireAdmin, ensureObjectId, async (req, res, next) => {
  try {
    const guitar = await Guitar.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!guitar) {
      return res.status(404).json({ message: "Guitar not found" });
    }
    return res.json(guitar);
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireAdmin, ensureObjectId, async (req, res, next) => {
  try {
    const guitar = await Guitar.findByIdAndDelete(req.params.id);
    if (!guitar) {
      return res.status(404).json({ message: "Guitar not found" });
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

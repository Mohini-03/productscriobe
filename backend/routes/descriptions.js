const express = require("express");
const router = express.Router();
const Description = require("../models/Description");
const requireAuth = require("../middleware/auth");

// Every route below requires a logged-in seller. req.sellerId is set by requireAuth.
router.use(requireAuth);

function validate(body) {
  const errors = [];
  if (!body.productName || body.productName.trim() === "")
    errors.push("productName is required");
  if (!body.keyIngredients || body.keyIngredients.trim() === "")
    errors.push("keyIngredients is required");
  if (!body.weight || body.weight.trim() === "")
    errors.push("weight is required");
  if (!body.features || body.features.trim() === "")
    errors.push("features is required");
  const validTones = ["premium", "traditional", "health-focused"];
  if (body.tone && !validTones.includes(body.tone))
    errors.push(`tone must be one of: ${validTones.join(", ")}`);
  return errors;
}

// Used when a seller saves without running (or after discarding) the AI
// generation step — the description field still needs to hold something
// coherent rather than being left blank.
function fallbackDescription({ productName, keyIngredients, weight, features, rawNotes }) {
  const base = `${productName} — made with ${keyIngredients}. ${weight} pack. ${features}.`;
  return rawNotes && rawNotes.trim() ? `${base} ${rawNotes.trim()}` : base;
}

router.post("/", async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", details: errors });
    }

    const { productName, category, tone, price, keyIngredients, weight, features, rawNotes, generatedDescription } = req.body;

    const created = await Description.create({
      seller: req.sellerId,
      productName,
      category,
      tone,
      price,
      keyIngredients,
      weight,
      features,
      rawNotes,
      // If no AI-generated text was supplied, fall back to a description
      // built from the structured fields (same rule used on update) so the
      // field is never empty.
      generatedDescription:
        generatedDescription !== undefined && generatedDescription.trim() !== ""
          ? generatedDescription
          : fallbackDescription({ productName, keyIngredients, weight, features, rawNotes }),
    });

    res.status(201).json({ message: "Description created", data: created });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = { seller: req.sellerId };
    if (req.query.tone) filter.tone = req.query.tone;

    const result = await Description.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: result.length, data: result });
  } catch (err) {
    next(err);
  }
});

router.get("/search", async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res
        .status(400)
        .json({ error: "Query parameter `q` is required for search" });
    }

    const regex = new RegExp(q, "i");
    const results = await Description.find({
      seller: req.sellerId,
      $or: [
        { productName: regex },
        { rawNotes: regex },
        { generatedDescription: regex },
        { category: regex },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({ count: results.length, query: q, data: results });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const desc = await Description.findOne({ _id: req.params.id, seller: req.sellerId });
    if (!desc) {
      return res
        .status(404)
        .json({ error: `Description with id '${req.params.id}' not found` });
    }
    res.status(200).json({ data: desc });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const current = await Description.findOne({ _id: req.params.id, seller: req.sellerId });
    if (!current) {
      return res
        .status(404)
        .json({ error: `Description with id '${req.params.id}' not found` });
    }

    const updates = { ...req.body };
    delete updates.id;
    delete updates._id;
    delete updates.seller; // ownership is immutable

    const structuralFieldChanged = ["keyIngredients", "weight", "features", "rawNotes", "tone"]
      .some((key) => updates[key] !== undefined);

    if (updates.generatedDescription === undefined && structuralFieldChanged) {
      // A structural field changed but no new AI/manual description was
      // supplied alongside it — rebuild the fallback from the (possibly
      // edited) fields, same rule as creation: no AI used means the
      // structured fields ARE the description.
      updates.generatedDescription = fallbackDescription({
        productName: updates.productName !== undefined ? updates.productName : current.productName,
        keyIngredients: updates.keyIngredients !== undefined ? updates.keyIngredients : current.keyIngredients,
        weight: updates.weight !== undefined ? updates.weight : current.weight,
        features: updates.features !== undefined ? updates.features : current.features,
        rawNotes: updates.rawNotes !== undefined ? updates.rawNotes : current.rawNotes,
      });
    }

    Object.assign(current, updates);
    await current.save();

    res.status(200).json({ message: "Description updated", data: current });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Description.findOneAndDelete({
      _id: req.params.id,
      seller: req.sellerId,
    });
    if (!deleted) {
      return res
        .status(404)
        .json({ error: `Description with id '${req.params.id}' not found` });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
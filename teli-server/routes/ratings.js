import express from "express";
import Rating from "../models/Rating.js";

const router = express.Router();

// Create a rating
router.post("/", async (req, res) => {
  try {
    const { userId, showId, showTitle, sentiment } = req.body;
    if (!userId || !showId || !showTitle || !sentiment) {
      return res.status(400).json({ msg: "Missing fields" });
    }
    if (!["amazing", "decent", "bad"].includes(sentiment)) {
      return res.status(400).json({ msg: "Invalid sentiment" });
    }

    const r = await Rating.create({ userId, showId, showTitle, sentiment });
    res.json({ id: r._id, ...r.toObject() });
  } catch (err) {
    console.error("Create rating error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// (Optional) fetch a user's ratings
router.get("/user/:userId", async (req, res) => {
  try {
    const rows = await Rating.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json(rows);
  } catch (err) {
    console.error("List ratings error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;

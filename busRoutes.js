// Bus routes
// Public endpoints to search and view buses for specific routes.

const express = require("express");
const Bus = require("../models/Bus");

const router = express.Router();

// GET /api/buses/search?from=Chennai&to=Madurai
router.get("/search", async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ message: "from and to are required" });
    }

    const buses = await Bus.find({
      fromCity: from,
      toCity: to,
    }).sort({ departureTime: 1 });

    res.json(buses);
  } catch (err) {
    console.error("Search buses error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/buses/:id
router.get("/:id", async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  } catch (err) {
    console.error("Get bus error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;


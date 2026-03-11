// Admin routes
// Allow admins to manage buses and view all bookings.

const express = require("express");
const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const { requireAdmin, requireAuth } = require("../middleware/auth");

const router = express.Router();

// Helper to protect admin endpoints
const adminOnly = [requireAuth, requireAdmin];

// POST /api/admin/buses
router.post("/buses", adminOnly, async (req, res) => {
  try {
    const bus = await Bus.create(req.body);
    res.status(201).json(bus);
  } catch (err) {
    console.error("Create bus error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/admin/buses/:id
router.put("/buses/:id", adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  } catch (err) {
    console.error("Update bus error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/admin/buses/:id
router.delete("/buses/:id", adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json({ message: "Bus deleted" });
  } catch (err) {
    console.error("Delete bus error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/admin/bookings
router.get("/bookings", adminOnly, async (_req, res) => {
  try {
    const bookings = await Booking.find().populate("bus user").sort({
      createdAt: -1,
    });
    res.json(bookings);
  } catch (err) {
    console.error("Admin get bookings error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;


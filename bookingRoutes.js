// Booking routes
// Authenticated endpoints to create and view bookings.

const express = require("express");
const Booking = require("../models/Booking");
const Bus = require("../models/Bus");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/bookings
// Creates a new booking for a bus and date, if seats are available.
router.post("/", requireAuth, async (req, res) => {
  try {
    const { busId, travelDate, seats, passenger } = req.body;
    if (!busId || !travelDate || !seats || !seats.length || !passenger) {
      return res.status(400).json({ message: "Missing booking data" });
    }

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    // Check already booked seats for that bus and date
    const existingBookings = await Booking.find({ bus: busId, travelDate });
    const alreadyBookedSeats = new Set(
      existingBookings.flatMap((b) => b.seats)
    );

    for (const seat of seats) {
      if (alreadyBookedSeats.has(seat)) {
        return res
          .status(400)
          .json({ message: `Seat ${seat} is already booked` });
      }
    }

    const totalPrice = seats.length * bus.price;

    const booking = await Booking.create({
      user: req.user.id,
      bus: busId,
      travelDate,
      seats,
      totalPrice,
      passenger,
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error("Create booking error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/bookings/my
// Get all bookings for the logged-in user.
router.get("/my", requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("bus")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    console.error("Get my bookings error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;


// Booking model
// Represents a ticket booking for a specific bus on a given date.

const mongoose = require("mongoose");

const passengerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
    travelDate: { type: String, required: true }, // ISO date string (YYYY-MM-DD)
    seats: [{ type: String, required: true }], // seat codes like "1A", "1B"
    totalPrice: { type: Number, required: true },
    passenger: { type: passengerSchema, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);


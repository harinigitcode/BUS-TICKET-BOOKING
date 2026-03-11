// Bus model
// Each bus belongs to a specific route and has basic data like timings and seat count.

const mongoose = require("mongoose");

const busSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    number: { type: String, required: true, unique: true },
    fromCity: { type: String, required: true },
    toCity: { type: String, required: true },
    departureTime: { type: String, required: true }, // e.g. "07:30"
    arrivalTime: { type: String, required: true }, // e.g. "11:45"
    duration: { type: String, required: true }, // e.g. "4h 15m"
    totalSeats: { type: Number, required: true },
    price: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bus", busSchema);


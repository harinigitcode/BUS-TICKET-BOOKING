// Main Express server for Bus Ticket Booking System
// This file wires together middleware, routes, and the database connection.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const connectDb = require("./src/config/db");
const { attachUser } = require("./src/middleware/auth");
const authRoutes = require("./src/routes/authRoutes");
const busRoutes = require("./src/routes/busRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDb();

// Global middlewares
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan("dev"));
app.use(attachUser);

// Simple health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Bus booking API is running" });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

// Serve frontend (optional: when you build and move files)
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


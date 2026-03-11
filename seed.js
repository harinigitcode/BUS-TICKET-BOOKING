// Simple seed script to populate sample cities and buses.
// Run with:  cd backend && npm run seed

require("dotenv").config({ path: "../backend/.env" });
const mongoose = require("mongoose");
const connectDb = require("../backend/src/config/db");
const Bus = require("../backend/src/models/Bus");

async function seed() {
  await connectDb();

  try {
    console.log("Clearing existing buses...");
    await Bus.deleteMany({});

    const buses = [
      {
        name: "Chennai Express",
        number: "CHE-101",
        fromCity: "Chennai",
        toCity: "Madurai",
        departureTime: "07:00",
        arrivalTime: "12:00",
        duration: "5h 0m",
        totalSeats: 40,
        price: 550,
      },
      {
        name: "Madurai Night Star",
        number: "MAD-202",
        fromCity: "Madurai",
        toCity: "Coimbatore",
        departureTime: "21:30",
        arrivalTime: "03:30",
        duration: "6h 0m",
        totalSeats: 36,
        price: 650,
      },
      {
        name: "Trichy CityLine",
        number: "TRY-303",
        fromCity: "Trichy",
        toCity: "Chennai",
        departureTime: "14:15",
        arrivalTime: "19:00",
        duration: "4h 45m",
        totalSeats: 32,
        price: 500,
      },
      {
        name: "Coimbatore Runner",
        number: "CBE-404",
        fromCity: "Coimbatore",
        toCity: "Salem",
        departureTime: "08:45",
        arrivalTime: "11:30",
        duration: "2h 45m",
        totalSeats: 28,
        price: 400,
      },
    ];

    await Bus.insertMany(buses);
    console.log("✅ Seeded sample buses.");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();


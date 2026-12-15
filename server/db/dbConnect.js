const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  const dbUrl = process.env.DB_URL || "mongodb://127.0.0.1:27017/photo_sharing";
  try {
    await mongoose.connect(dbUrl);
    console.log("Successfully connected to MongoDB:", dbUrl);
  } catch (error) {
    console.error("Unable to connect to MongoDB:", error.message);
  }
}

module.exports = dbConnect;

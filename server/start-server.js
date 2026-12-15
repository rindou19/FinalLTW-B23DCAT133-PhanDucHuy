require("dotenv").config();
const mongoose = require("mongoose");
const dbLoad = require("./db/dbLoad");

async function main() {
  const dbUrl = process.env.DB_URL;
  if (dbUrl && !dbUrl.includes("127.0.0.1") && !dbUrl.includes("localhost")) {
    try {
      console.log(">> Connecting to MongoDB Atlas:", dbUrl);
      await mongoose.connect(dbUrl);
      console.log(">> Connected to MongoDB Atlas successfully!");

      const User = require("./db/userModel");
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log(">> Database is empty, loading initial dataset...");
        await dbLoad(dbUrl, false);
        console.log(">> Initial dataset loaded!");
      }
    } catch (err) {
      console.log(">> Notice: Could not connect to MongoDB Atlas (" + err.message + ")");
      console.log(">> Running server with local data store fallback.");
    }
  } else {
    console.log(">> Notice: No MongoDB Atlas DB_URL set in .env.");
    console.log(">> Running server with local data store fallback.");
  }

  require("./index");
}

main().catch((err) => {
  console.error("Server startup error:", err);
});

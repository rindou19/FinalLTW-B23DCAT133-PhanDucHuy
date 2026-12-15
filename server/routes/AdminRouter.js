const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const memoryStore = require("../db/memoryStore");
const {
  signToken,
  extractToken,
  verifyToken,
  revokeToken,
} = require("../middleware/auth");

const router = express.Router();

// POST /admin/login
router.post("/login", async (request, response) => {
  const { login_name, password } = request.body || {};

  if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
    return response.status(400).send({ message: "login_name is required." });
  }

  const normalizedLogin = login_name.trim();

  try {
    let user = null;
    if (mongoose.connection.readyState === 1) {
      user = await User.findOne({ login_name: normalizedLogin });
    } else {
      user = memoryStore.users.find((u) => u.login_name === normalizedLogin);
    }

    if (!user) {
      return response
        .status(400)
        .send({ message: `Account "${normalizedLogin}" does not exist.` });
    }

    if (user.password && password !== user.password) {
      return response
        .status(400)
        .send({ message: "Incorrect password. Please try again." });
    }

    const token = signToken(user);
    return response.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token,
    });
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
});

// POST /admin/logout
router.post("/logout", (request, response) => {
  const token = extractToken(request);
  const decoded = verifyToken(token);

  if (!decoded) {
    return response
      .status(400)
      .send({ message: "No user is currently logged in." });
  }

  revokeToken(token);
  return response.status(200).send({ message: "Logged out successfully." });
});

module.exports = router;

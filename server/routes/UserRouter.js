const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const memoryStore = require("../db/memoryStore");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /user — Problem 4: Register a new user (no auth required)
router.post("/", async (request, response) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location = "",
    description = "",
    occupation = "",
  } = request.body || {};

  if (!login_name || typeof login_name !== "string" || !login_name.trim()) {
    return response.status(400).send({ message: "login_name is required." });
  }
  if (!password || typeof password !== "string" || !password.trim()) {
    return response.status(400).send({ message: "password is required." });
  }
  if (!first_name || typeof first_name !== "string" || !first_name.trim()) {
    return response.status(400).send({ message: "first_name is required." });
  }
  if (!last_name || typeof last_name !== "string" || !last_name.trim()) {
    return response.status(400).send({ message: "last_name is required." });
  }

  const trimmedLogin = login_name.trim();

  try {
    if (mongoose.connection.readyState === 1) {
      const existing = await User.findOne({ login_name: trimmedLogin });
      if (existing) {
        return response
          .status(400)
          .send({ message: `login_name "${trimmedLogin}" already exists.` });
      }

      const newUser = await User.create({
        login_name: trimmedLogin,
        password,
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        location: typeof location === "string" ? location.trim() : "",
        description: typeof description === "string" ? description.trim() : "",
        occupation: typeof occupation === "string" ? occupation.trim() : "",
      });

      return response.status(200).json({
        _id: newUser._id,
        login_name: newUser.login_name,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        location: newUser.location,
        description: newUser.description,
        occupation: newUser.occupation,
      });
    }

    const existing = memoryStore.users.find((u) => u.login_name === trimmedLogin);
    if (existing) {
      return response
        .status(400)
        .send({ message: `login_name "${trimmedLogin}" already exists.` });
    }

    const newUser = {
      _id: memoryStore.generateId(),
      login_name: trimmedLogin,
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: typeof location === "string" ? location.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      occupation: typeof occupation === "string" ? occupation.trim() : "",
    };
    memoryStore.users.push(newUser);

    return response.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      location: newUser.location,
      description: newUser.description,
      occupation: newUser.occupation,
    });
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
});

// GET /user/list
router.get("/list", requireAuth, async (request, response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find({}, "_id first_name last_name");
      return response.json(users);
    }
    const users = memoryStore.users.map((u) => ({
      _id: u._id,
      first_name: u.first_name,
      last_name: u.last_name,
    }));
    return response.json(users);
  } catch (error) {
    return response.status(500).send({ message: error.message });
  }
});

// GET /user/counts
router.get("/counts", requireAuth, async (request, response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find({}, "_id");
      const photos = await Photo.find({}, "user_id comments");
      const counts = {};

      users.forEach((u) => {
        counts[u._id.toString()] = { photo_count: 0, comment_count: 0 };
      });

      photos.forEach((p) => {
        const uid = p.user_id ? p.user_id.toString() : null;
        if (uid && counts[uid]) {
          counts[uid].photo_count += 1;
        }
        if (p.comments) {
          p.comments.forEach((c) => {
            const commenterId = c.user_id ? c.user_id.toString() : null;
            if (commenterId && counts[commenterId]) {
              counts[commenterId].comment_count += 1;
            }
          });
        }
      });
      return response.json(counts);
    }

    const counts = {};
    memoryStore.users.forEach((u) => {
      counts[u._id] = { photo_count: 0, comment_count: 0 };
    });
    memoryStore.photos.forEach((p) => {
      if (p.user_id && counts[p.user_id]) {
        counts[p.user_id].photo_count += 1;
      }
      if (p.comments) {
        p.comments.forEach((c) => {
          if (c.user_id && counts[c.user_id]) {
            counts[c.user_id].comment_count += 1;
          }
        });
      }
    });
    return response.json(counts);
  } catch (error) {
    return response.status(500).send({ message: error.message });
  }
});

// GET /user/:id
router.get("/:id", requireAuth, async (request, response) => {
  const { id } = request.params;
  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return response.status(400).send({ message: "Invalid user id: " + id });
      }
      const user = await User.findById(
        id,
        "_id first_name last_name location description occupation"
      );
      if (!user) {
        return response
          .status(400)
          .send({ message: "User not found with id: " + id });
      }
      return response.json(user);
    }

    const user = memoryStore.users.find((u) => u._id === id);
    if (!user) {
      return response
        .status(400)
        .send({ message: "User not found with id: " + id });
    }
    return response.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
});

module.exports = router;

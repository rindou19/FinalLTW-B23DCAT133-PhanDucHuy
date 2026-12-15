const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const memoryStore = require("../db/memoryStore");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const imagesDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `U${Date.now()}_${Math.round(Math.random() * 10000)}_${safeName}`);
  },
});

const upload = multer({ storage });

function formatMemoryPhoto(photo) {
  const comments = (photo.comments || []).map((c) => {
    const commentUser = memoryStore.users.find((u) => u._id === c.user_id);
    return {
      _id: c._id,
      comment: c.comment,
      date_time: c.date_time,
      user: commentUser
        ? {
            _id: commentUser._id,
            first_name: commentUser.first_name,
            last_name: commentUser.last_name,
          }
        : null,
    };
  });

  return {
    _id: photo._id,
    user_id: photo.user_id,
    file_name: photo.file_name,
    date_time: photo.date_time,
    comments,
  };
}

async function getPhotosOfUser(userId, response) {
  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return response.status(400).send({ message: "Invalid user id: " + userId });
      }

      const user = await User.findById(userId);
      if (!user) {
        return response.status(400).send({ message: "User not found with id: " + userId });
      }

      const photos = await Photo.find({ user_id: userId }).lean();

      const formattedPhotos = await Promise.all(
        photos.map(async (photo) => {
          let comments = [];
          if (photo.comments && photo.comments.length > 0) {
            comments = await Promise.all(
              photo.comments.map(async (comment) => {
                let commentUser = null;
                if (comment.user_id) {
                  commentUser = await User.findById(
                    comment.user_id,
                    "_id first_name last_name"
                  );
                }
                return {
                  _id: comment._id,
                  comment: comment.comment,
                  date_time: comment.date_time,
                  user: commentUser
                    ? {
                        _id: commentUser._id,
                        first_name: commentUser.first_name,
                        last_name: commentUser.last_name,
                      }
                    : null,
                };
              })
            );
          }

          return {
            _id: photo._id,
            user_id: photo.user_id,
            comments,
            file_name: photo.file_name,
            date_time: photo.date_time,
          };
        })
      );

      return response.json(formattedPhotos);
    }

    const user = memoryStore.users.find((u) => u._id === userId);
    if (!user) {
      return response.status(400).send({ message: "User not found with id: " + userId });
    }
    const photos = memoryStore.photos
      .filter((p) => p.user_id === userId)
      .map(formatMemoryPhoto);
    return response.json(photos);
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
}

// POST /photos/new — Problem 3: Upload a new photo
router.post("/new", requireAuth, upload.single("uploadedphoto"), async (request, response) => {
  if (!request.file) {
    return response.status(400).send({ message: "No photo file provided." });
  }

  const fileName = request.file.filename;
  const userId = request.user._id;
  const dateTime = new Date();

  try {
    if (mongoose.connection.readyState === 1) {
      const newPhoto = await Photo.create({
        file_name: fileName,
        date_time: dateTime,
        user_id: userId,
        comments: [],
      });
      return response.status(200).json({
        _id: newPhoto._id,
        file_name: newPhoto.file_name,
        date_time: newPhoto.date_time,
        user_id: newPhoto.user_id,
        comments: [],
      });
    }

    const newPhoto = {
      _id: memoryStore.generateId(),
      file_name: fileName,
      date_time: dateTime.toISOString(),
      user_id: userId,
      comments: [],
    };
    memoryStore.photos.push(newPhoto);
    return response.status(200).json(newPhoto);
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
});

// POST /commentsOfPhoto/:photo_id — Problem 2: Add comment to a photo
async function addCommentToPhoto(request, response) {
  const { photo_id } = request.params;
  const { comment } = request.body || {};

  if (!comment || typeof comment !== "string" || !comment.trim()) {
    return response.status(400).send({ message: "Comment cannot be empty." });
  }

  const trimmedComment = comment.trim();
  const userId = request.user._id;

  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(photo_id)) {
        return response.status(400).send({ message: "Invalid photo id: " + photo_id });
      }
      const photo = await Photo.findById(photo_id);
      if (!photo) {
        return response.status(400).send({ message: "Photo not found: " + photo_id });
      }

      const newComment = {
        comment: trimmedComment,
        date_time: new Date(),
        user_id: userId,
      };
      photo.comments.push(newComment);
      await photo.save();

      const savedComment = photo.comments[photo.comments.length - 1];
      const commentUser = await User.findById(userId, "_id first_name last_name");

      return response.status(200).json({
        _id: savedComment._id,
        comment: savedComment.comment,
        date_time: savedComment.date_time,
        user: commentUser
          ? {
              _id: commentUser._id,
              first_name: commentUser.first_name,
              last_name: commentUser.last_name,
            }
          : {
              _id: request.user._id,
              first_name: request.user.first_name,
              last_name: request.user.last_name,
            },
      });
    }

    const photo = memoryStore.photos.find((p) => p._id === photo_id);
    if (!photo) {
      return response.status(400).send({ message: "Photo not found: " + photo_id });
    }

    const savedComment = {
      _id: memoryStore.generateId(),
      comment: trimmedComment,
      date_time: new Date().toISOString(),
      user_id: userId,
    };
    photo.comments.push(savedComment);

    const commentUser = memoryStore.users.find((u) => u._id === userId);
    return response.status(200).json({
      _id: savedComment._id,
      comment: savedComment.comment,
      date_time: savedComment.date_time,
      user: commentUser
        ? {
            _id: commentUser._id,
            first_name: commentUser.first_name,
            last_name: commentUser.last_name,
          }
        : null,
    });
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
}

router.post("/commentsOfPhoto/:photo_id", requireAuth, addCommentToPhoto);

router.get("/photosOfUser/:id", requireAuth, async (request, response) => {
  await getPhotosOfUser(request.params.id, response);
});

router.get("/commentsOfUser/:id", requireAuth, async (request, response) => {
  const { id } = request.params;
  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return response.status(400).send({ message: "Invalid user id: " + id });
      }

      const user = await User.findById(id);
      if (!user) {
        return response.status(400).send({ message: "User not found with id: " + id });
      }

      const photos = await Photo.find({ "comments.user_id": id }).lean();
      const userComments = [];

      photos.forEach((photo) => {
        if (photo.comments) {
          photo.comments.forEach((c) => {
            if (c.user_id && c.user_id.toString() === id.toString()) {
              userComments.push({
                _id: c._id,
                comment: c.comment,
                date_time: c.date_time,
                photo_id: photo._id,
                photo_owner_id: photo.user_id,
                file_name: photo.file_name,
              });
            }
          });
        }
      });

      return response.json(userComments);
    }

    const user = memoryStore.users.find((u) => u._id === id);
    if (!user) {
      return response.status(400).send({ message: "User not found with id: " + id });
    }
    const allComments = [];
    memoryStore.photos.forEach((photo) => {
      if (photo.comments) {
        photo.comments.forEach((c) => {
          if (c.user_id === id) {
            allComments.push({
              _id: c._id,
              comment: c.comment,
              date_time: c.date_time,
              photo_id: photo._id,
              photo_owner_id: photo.user_id,
              file_name: photo.file_name,
            });
          }
        });
      }
    });
    return response.json(allComments);
  } catch (error) {
    return response.status(400).send({ message: error.message });
  }
});

router.get("/:id", requireAuth, async (request, response) => {
  await getPhotosOfUser(request.params.id, response);
});

router.addCommentToPhoto = addCommentToPhoto;

module.exports = router;

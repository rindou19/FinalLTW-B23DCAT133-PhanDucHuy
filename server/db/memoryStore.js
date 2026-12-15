const crypto = require("crypto");
const models = require("../modelData/models.js");

function generateId() {
  return crypto.randomBytes(12).toString("hex");
}

const seedUsers = models.userListModel().map((u) => ({
  _id: u._id,
  first_name: u.first_name,
  last_name: u.last_name,
  location: u.location || "",
  description: u.description || "",
  occupation: u.occupation || "",
  login_name: u.last_name.toLowerCase(),
  password: "weak",
}));

const seedPhotos = [];
models.userListModel().forEach((u) => {
  const userPhotos = models.photoOfUserModel(u._id) || [];
  userPhotos.forEach((p) => {
    seedPhotos.push({
      _id: p._id,
      file_name: p.file_name,
      date_time: p.date_time,
      user_id: p.user_id,
      comments: (p.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user_id: c.user ? c.user._id : c.user_id,
      })),
    });
  });
});

const memoryStore = {
  users: seedUsers,
  photos: seedPhotos,
  generateId,
};

module.exports = memoryStore;

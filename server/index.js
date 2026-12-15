const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const SchemaInfo = require("./db/schemaInfo");
const models = require("./modelData/models.js");
const { requireAuth } = require("./middleware/auth");

dbConnect();

app.use(cors());
app.use(express.json());

// Static uploaded & initial photos
app.use("/images", express.static(path.join(__dirname, "images")));

// Auth routes (public)
app.use("/admin", AdminRouter);
app.use("/api/admin", AdminRouter);

// User routes (POST /user is public registration; GET routes require auth)
app.use("/api/user", UserRouter);
app.use("/user", UserRouter);

// Photo & Comment routes (all require auth)
app.post("/commentsOfPhoto/:photo_id", requireAuth, PhotoRouter.addCommentToPhoto);
app.use("/photos", PhotoRouter);
app.use("/api/photo", PhotoRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/photo", PhotoRouter);

app.get("/test/info", requireAuth, async (request, response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const info = await SchemaInfo.findOne();
      return response.json(info);
    }
    return response.json(models.schemaInfo());
  } catch (error) {
    return response.status(500).send({ message: error.message });
  }
});

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});

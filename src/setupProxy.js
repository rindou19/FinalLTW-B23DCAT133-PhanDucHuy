const modelsPromise = import("./modelData/models.js").then((m) => m.default);

module.exports = function (app) {
  app.get("/test/info", async (req, res) => {
    try {
      const models = await modelsPromise;
      res.json(models.schemaInfo());
    } catch (e) {
      res.status(500).send(e.toString());
    }
  });

  app.get("/user/list", async (req, res) => {
    try {
      const models = await modelsPromise;
      res.json(models.userListModel());
    } catch (e) {
      res.status(500).send(e.toString());
    }
  });

  app.get("/user/:id", async (req, res) => {
    try {
      const models = await modelsPromise;
      const user = models.userModel(req.params.id);
      if (!user) {
        return res.status(400).send("User not found");
      }
      res.json(user);
    } catch (e) {
      res.status(500).send(e.toString());
    }
  });

  app.get("/photosOfUser/:id", async (req, res) => {
    try {
      const models = await modelsPromise;
      const photos = models.photoOfUserModel(req.params.id);
      if (!photos) {
        return res.status(400).send("Photos not found");
      }
      res.json(photos);
    } catch (e) {
      res.status(500).send(e.toString());
    }
  });
};

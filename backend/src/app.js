
const express = require("express");
const cors = require("cors");
const path = require("path");
const routes = require("./routes");

const app = express();
app.use(require("./middlewares/requestLogger"));

const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
};

app.use(cors(corsOptions));
app.use(express.json());

// Rendre les photos de profil accessibles
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"))
);

app.get("/", (req, res) => {
  res.json({
    message: "API Signalement Quartier fonctionne correctement ! - Test CD automatique"
  });
});

app.use("/api", routes);

module.exports = app;

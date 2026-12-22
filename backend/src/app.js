const express = require("express");
const cors = require("cors");
const routes = require("./routes");

const app = express();

const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API Signalement Quartier fonctionne correctement ! - Test CD automatique" });
});

app.use("/api", routes);

module.exports = app;

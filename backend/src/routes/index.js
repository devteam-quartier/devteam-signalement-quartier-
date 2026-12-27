
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const authRoutes = require("./authRoutes");
const reportRoutes = require("./reportRoutes");
const notificationRoutes = require("./notificationRoutes");
const moderationRoutes = require("./moderationRoutes");
const verifierToken = require("../middlewares/authMiddleware");
const compteActif = require("../middlewares/compteActifMiddleware");
const { denoncer } = require("../controllers/contenuController");

// Vérifier l'API et la connexion à PostgreSQL
router.get("/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS date_serveur, current_database() AS base"
    );

    res.status(200).json({
      status: "ok",
      message: "API et base de données fonctionnent correctement",
      database: result.rows[0].base,
      serverTime: result.rows[0].date_serveur
    });
  } catch (error) {
    console.error("Erreur de connexion à PostgreSQL :", error.message);

    res.status(500).json({
      status: "error",
      message: "Impossible de communiquer avec la base de données"
    });
  }
});

// Routes d'authentification
router.use("/auth", authRoutes);

// Routes des signalements
router.use("/signalements", reportRoutes);

// Routes des notifications
router.use("/notifications", notificationRoutes);

// Espace modérateur
router.use("/moderation", moderationRoutes);

// Dénonciation d'un contenu par un citoyen
router.post("/denonciations", verifierToken, compteActif, denoncer);

module.exports = router;

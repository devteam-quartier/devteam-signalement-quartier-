
const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const authRoutes = require("./authRoutes");
const reportRoutes = require("./reportRoutes");
const notificationRoutes = require("./notificationRoutes");
const responsableRoutes = require("./responsableRoutes");
const agentRoutes = require("./agentRoutes");

const quartierRoutes = require("./quartierRoutes");
const userRoutes = require("./userRoutes");
const categoryRoutes = require("./categoryRoutes");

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

// Routes de l'espace Responsable
router.use("/responsable", responsableRoutes);

// Routes de l'espace Agent technique
router.use("/agent", agentRoutes);

// routes des quartiers 
router.use("/quartiers", quartierRoutes);

// routes des utilisateurs 
router.use("/users", userRoutes);

// routes des catégories
router.use("/categories", categoryRoutes);

// routes des services techniques
router.use("/services", require("./serviceRoutes"));

router.use("/moderation", require("./moderationRoutes"));

module.exports = router;

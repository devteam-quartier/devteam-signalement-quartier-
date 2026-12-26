
const express = require("express");
const router = express.Router();

const verifierToken = require("../middlewares/authMiddleware");

const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require("../controllers/notificationController");

// Toutes les routes nécessitent une authentification
router.use(verifierToken);

// Récupérer les notifications
router.get("/", getNotifications);

// Marquer toutes les notifications comme lues
router.patch("/lire-tout", markAllAsRead);

// Marquer une notification comme lue
router.patch("/:id/lue", markAsRead);

module.exports = router;

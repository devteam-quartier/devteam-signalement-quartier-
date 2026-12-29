
const express = require("express");
const router = express.Router();

const {
  getUsers,
  updateUserRole,
  deactivateUser,
  activateUser,
  deleteUser
} = require("../controllers/userController");

const verifierToken = require("../middlewares/authMiddleware");
const verifierAdmin = require("../middlewares/adminMiddleware");

// Protection de toutes les routes
router.use(verifierToken, verifierAdmin);

// Liste des utilisateurs
router.get("/", getUsers);

// Modification du rôle
router.put("/:id/role", updateUserRole);

// Désactivation
router.patch("/:id/desactiver", deactivateUser);

// Réactivation
router.patch("/:id/activer", activateUser);

// Suppression définitive
router.delete("/:id", deleteUser);

module.exports = router;

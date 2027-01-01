const express = require("express");
const router = express.Router();

const {
  getCategories,
  getQuartiers,
  createReport,
  getMyReports,
  getPublicComments,
  createPublicComment,
  getSupportInfo,
  toggleSupport,
  getPublicReport,
  getMapReports
} = require("../controllers/reportController");

const verifierToken = require("../middlewares/authMiddleware");
const upload = require("../middlewares/reportUploadMiddleware");
const compteActif = require("../middlewares/compteActifMiddleware");

// Signalements publics pour la carte
router.get("/carte", getMapReports);

// Catégories disponibles (accessibles aux visiteurs et aux citoyens)
router.get("/categories", getCategories);

// Quartiers disponibles
router.get("/quartiers", verifierToken, getQuartiers);

// Signalements du citoyen connecté
router.get("/mes-signalements", verifierToken, getMyReports);

router.get("/:id", verifierToken, getPublicReport);

// Commentaires publics
router.get("/:id/commentaires", verifierToken, getPublicComments);
router.post("/:id/commentaires", verifierToken, compteActif, createPublicComment);

// Soutiens
router.get("/:id/soutien", verifierToken, getSupportInfo);
router.post("/:id/soutien", verifierToken, toggleSupport);

// Création d'un signalement
router.post(
  "/",
  verifierToken,
  compteActif,
  upload.single("photo"),
  createReport
);

module.exports = router;
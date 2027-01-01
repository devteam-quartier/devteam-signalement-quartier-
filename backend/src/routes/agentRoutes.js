const express = require("express");
const router = express.Router();

const verifierToken = require("../middlewares/authMiddleware");
const verifierPermission = require("../middlewares/permissionMiddleware");
const uploadIntervention = require("../middlewares/interventionUploadMiddleware");


const {
  consulterService,
  consulterSignalements,
  prendreEnCharge,
  modifierStatut,
  ajouterPhotoIntervention
} = require("../controllers/agentController");

// Consulter le service de l'agent
router.get(
  "/service",
  verifierToken,
  verifierPermission("CONSULTER_AFFECTATIONS"),
  consulterService
);

// Consulter les signalements affectés
router.get(
  "/signalements",
  verifierToken,
  verifierPermission("CONSULTER_AFFECTATIONS"),
  consulterSignalements
);

// Prendre en charge un signalement
router.put(
  "/signalements/:id/prendre-en-charge",
  verifierToken,
  verifierPermission("PRENDRE_EN_CHARGE"),
  prendreEnCharge
);

// Modifier le statut d'un signalement
router.put(
  "/signalements/:id/statut",
  verifierToken,
  verifierPermission("MODIFIER_STATUT"),
  modifierStatut
);

router.post(
  "/signalements/:id/photo-intervention",
  verifierToken,
  verifierPermission("AJOUTER_PHOTO_INTERVENTION"),
  uploadIntervention.single("photo"),
  ajouterPhotoIntervention
);

module.exports = router;
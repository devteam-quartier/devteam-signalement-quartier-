
const express = require("express");
const router = express.Router();

const {
  getQuartiers,
  addQuartier,
  updateQuartier,
  updateQuartierStatut,
  deleteQuartier
} = require("../controllers/quartierController");

const verifierToken = require("../middlewares/authMiddleware");
const verifierAdmin = require("../middlewares/adminMiddleware");

// Accès réservé à l'administrateur
router.use(verifierToken, verifierAdmin);

router.get("/", getQuartiers);
router.post("/", addQuartier);
router.put("/:id", updateQuartier);
router.patch("/:id/statut", updateQuartierStatut);
router.delete("/:id", deleteQuartier);

module.exports = router;

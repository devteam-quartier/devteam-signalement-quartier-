
const express = require("express");
const router = express.Router();

const {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory
} = require("../controllers/categoryController");

const verifierToken = require("../middlewares/authMiddleware");
const verifierAdmin = require("../middlewares/adminMiddleware");

// Toutes les opérations sont réservées à l'administrateur
router.use(verifierToken, verifierAdmin);

// Récupérer toutes les catégories
router.get("/", getCategories);

// Ajouter une catégorie
router.post("/", addCategory);

// Modifier une catégorie
router.put("/:id", updateCategory);

// Supprimer une catégorie
router.delete("/:id", deleteCategory);

module.exports = router;

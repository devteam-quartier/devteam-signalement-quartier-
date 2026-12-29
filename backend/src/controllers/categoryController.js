
const pool = require("../config/db");

// 1. Récupérer toutes les catégories
async function getCategories(req, res) {
  try {
    const result = await pool.query(
      `SELECT id_categorie, nom_categorie, description, actif
       FROM categorie
       ORDER BY id_categorie ASC`
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur récupération catégories :", error.message);
    res.status(500).json({ message: "Erreur lors du chargement des catégories" });
  }
}

// 2. Ajouter une catégorie
async function addCategory(req, res) {
  try {
    const { nom_categorie, description } = req.body;

    if (!nom_categorie || !nom_categorie.trim()) {
      return res.status(400).json({
        message: "Le nom de la catégorie est obligatoire"
      });
    }

    const result = await pool.query(
      `INSERT INTO categorie (nom_categorie, description, actif)
       VALUES ($1, $2, TRUE)
       RETURNING id_categorie, nom_categorie, description, actif`,
      [nom_categorie.trim(), description || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur ajout catégorie :", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Cette catégorie existe déjà"
      });
    }

    res.status(500).json({ message: "Erreur lors de l'ajout de la catégorie" });
  }
}

// 3. Modifier une catégorie
async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { nom_categorie, description, actif } = req.body;

    if (!nom_categorie || !nom_categorie.trim()) {
      return res.status(400).json({
        message: "Le nom de la catégorie est obligatoire"
      });
    }

    const result = await pool.query(
      `UPDATE categorie
       SET nom_categorie = $1,
           description = $2,
           actif = $3
       WHERE id_categorie = $4
       RETURNING id_categorie, nom_categorie, description, actif`,
      [nom_categorie.trim(), description || null, actif !== false, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Catégorie introuvable"
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Erreur modification catégorie :", error.message);
    res.status(500).json({ message: "Erreur lors de la modification de la catégorie" });
  }
}

// 4. Supprimer une catégorie
async function deleteCategory(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM categorie
       WHERE id_categorie = $1
       RETURNING id_categorie`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Catégorie introuvable"
      });
    }

    res.status(200).json({
      message: "Catégorie supprimée avec succès"
    });
  } catch (error) {
    console.error("Erreur suppression catégorie :", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cette catégorie est utilisée par des signalements. Désactive-la plutôt que de la supprimer."
      });
    }

    res.status(500).json({ message: "Erreur lors de la suppression de la catégorie" });
  }
}

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory
};


const pool = require("../config/db");

// Récupérer tous les quartiers
const getQuartiers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id_quartier, nom_quartier, description, actif
       FROM quartier
       ORDER BY id_quartier ASC`
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur récupération quartiers :", error.message);
    res.status(500).json({
      message: "Erreur lors de la récupération des quartiers."
    });
  }
};

// Ajouter un quartier
const addQuartier = async (req, res) => {
  try {
    const { nom_quartier, description } = req.body;

    if (!nom_quartier || !nom_quartier.trim()) {
      return res.status(400).json({
        message: "Le nom du quartier est obligatoire."
      });
    }

    const result = await pool.query(
      `INSERT INTO quartier (nom_quartier, description, actif)
       VALUES ($1, $2, TRUE)
       RETURNING id_quartier, nom_quartier, description, actif`,
      [nom_quartier.trim(), description?.trim() || null]
    );

    res.status(201).json({
      message: "Quartier ajouté avec succès.",
      quartier: result.rows[0]
    });
  } catch (error) {
    console.error("Erreur ajout quartier :", error.message);
    res.status(500).json({
      message: "Erreur lors de l'ajout du quartier."
    });
  }
};

// Modifier un quartier
const updateQuartier = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom_quartier, description } = req.body;

    if (!nom_quartier || !nom_quartier.trim()) {
      return res.status(400).json({
        message: "Le nom du quartier est obligatoire."
      });
    }

    const result = await pool.query(
      `UPDATE quartier
       SET nom_quartier = $1,
           description = $2
       WHERE id_quartier = $3
       RETURNING id_quartier, nom_quartier, description, actif`,
      [nom_quartier.trim(), description?.trim() || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Quartier introuvable."
      });
    }

    res.status(200).json({
      message: "Quartier modifié avec succès.",
      quartier: result.rows[0]
    });
  } catch (error) {
    console.error("Erreur modification quartier :", error.message);
    res.status(500).json({
      message: "Erreur lors de la modification du quartier."
    });
  }
};

// Activer ou désactiver un quartier
const updateQuartierStatut = async (req, res) => {
  try {
    const { id } = req.params;
    const { actif } = req.body;

    if (typeof actif !== "boolean") {
      return res.status(400).json({
        message: "Le statut actif doit être un booléen."
      });
    }

    const result = await pool.query(
      `UPDATE quartier
       SET actif = $1
       WHERE id_quartier = $2
       RETURNING id_quartier, nom_quartier, description, actif`,
      [actif, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Quartier introuvable."
      });
    }

    res.status(200).json({
      message: actif
        ? "Quartier activé avec succès."
        : "Quartier désactivé avec succès.",
      quartier: result.rows[0]
    });
  } catch (error) {
    console.error("Erreur changement statut :", error.message);
    res.status(500).json({
      message: "Erreur lors du changement de statut."
    });
  }
};

// Supprimer un quartier
const deleteQuartier = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM quartier
       WHERE id_quartier = $1
       RETURNING id_quartier`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Quartier introuvable."
      });
    }

    res.status(200).json({
      message: "Quartier supprimé avec succès."
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        message: "Ce quartier est associé à des signalements. Désactivez-le plutôt que de le supprimer."
      });
    }

    console.error("Erreur suppression quartier :", error.message);
    res.status(500).json({
      message: "Erreur lors de la suppression du quartier."
    });
  }
};

module.exports = {
  getQuartiers,
  addQuartier,
  updateQuartier,
  updateQuartierStatut,
  deleteQuartier
};

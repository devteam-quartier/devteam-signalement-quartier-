const pool = require("../config/db");

async function verifierAdmin(req, res, next) {
  try {
    const idUtilisateur = req.utilisateur?.id_utilisateur;

    if (!idUtilisateur) {
      return res.status(401).json({
        message: "Authentification requise."
      });
    }

    const result = await pool.query(
      `SELECT r.nom_role
       FROM utilisateur u
       JOIN role r ON u.id_role = r.id_role
       WHERE u.id_utilisateur = $1`,
      [idUtilisateur]
    );

    if (
      result.rows.length === 0 ||
      result.rows[0].nom_role !== "ADMINISTRATEUR"
    ) {
      return res.status(403).json({
        message: "Accès réservé à l'administrateur."
      });
    }

    next();
  } catch (error) {
    console.error("Erreur vérification administrateur :", error.message);

    res.status(500).json({
      message: "Erreur lors de la vérification des autorisations."
    });
  }
}

module.exports = verifierAdmin;
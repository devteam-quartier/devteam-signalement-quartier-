const pool = require("../config/db");

// Refuse les comptes désactivés
async function compteActif(req, res, next) {
  try {
    const { rows } = await pool.query(
      "SELECT statut_compte FROM utilisateur WHERE id_utilisateur = $1",
      [req.utilisateur.id_utilisateur]
    );
    if (rows[0]?.statut_compte !== "ACTIF") {
      return res.status(403).json({ message: "Votre compte est désactivé." });
    }
    next();
  } catch (error) {
    console.error("Erreur vérification du compte :", error.message);
    res.status(500).json({ message: "Impossible de vérifier votre compte." });
  }
}

module.exports = compteActif;

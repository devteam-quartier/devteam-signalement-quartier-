const pool = require("../config/db");

// Le rôle et l'état du compte sont relus en base (le token peut être ancien)
async function verifierModerateur(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT r.nom_role, u.statut_compte
         FROM utilisateur u JOIN role r ON r.id_role = u.id_role
        WHERE u.id_utilisateur = $1`,
      [req.utilisateur.id_utilisateur]
    );
    if (rows[0]?.nom_role !== "MODERATEUR" || rows[0]?.statut_compte !== "ACTIF") {
      return res.status(403).json({ message: "Accès réservé aux modérateurs." });
    }
    next();
  } catch (error) {
    console.error("Erreur vérification du rôle :", error.message);
    res.status(500).json({ message: "Impossible de vérifier vos droits." });
  }
}

module.exports = verifierModerateur;

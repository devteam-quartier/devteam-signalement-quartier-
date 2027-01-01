const pool = require("../config/db");

// Vérifier si l'utilisateur possède une permission précise
function verifierPermission(nomPermission) {
  return async (req, res, next) => {
    try {
      const idUtilisateur = req.utilisateur.id_utilisateur;

      const resultat = await pool.query(
        `SELECT 1
         FROM utilisateur u
         INNER JOIN role_permission rp
           ON u.id_role = rp.id_role
         INNER JOIN permission p
           ON rp.id_permission = p.id_permission
         WHERE u.id_utilisateur = $1
           AND u.statut_compte = 'ACTIF'
           AND p.nom_permission = $2`,
        [idUtilisateur, nomPermission]
      );

      if (resultat.rows.length === 0) {
        return res.status(403).json({
          message: "Vous ne possédez pas la permission nécessaire."
        });
      }

      next();
    } catch (error) {
      console.error("Erreur vérification permission :", error.message);

      return res.status(500).json({
        message: "Erreur lors de la vérification des permissions."
      });
    }
  };
}

module.exports = verifierPermission;
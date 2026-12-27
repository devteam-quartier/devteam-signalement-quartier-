
const express = require("express");
const router = express.Router();

const pool = require("../config/db");

const {
  register,
  login,
  updateProfile,
  updatePassword
} = require("../controllers/authController");

const verifierToken = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

// Inscription avec photo facultative
router.post("/register", upload.single("photo_profil"), register);

// Connexion
router.post("/login", login);

// Récupérer les informations du compte connecté
router.get("/me", verifierToken, async (req, res) => {
  try {
    const resultat = await pool.query(
      `SELECT
          u.id_utilisateur,
          u.nom,
          u.prenom,
          u.email,
          u.telephone,
          u.photo_profil,
          u.id_role,
          u.statut_compte,
          r.nom_role
       FROM utilisateur u
       INNER JOIN role r ON u.id_role = r.id_role
       WHERE u.id_utilisateur = $1`,
      [req.utilisateur.id_utilisateur]
    );

    if (resultat.rows.length === 0) {
      return res.status(401).json({
        message: "Utilisateur introuvable"
      });
    }

    const utilisateur = resultat.rows[0];

    if (utilisateur.statut_compte !== "ACTIF") {
      return res.status(403).json({
        message: "Ce compte est désactivé"
      });
    }

    return res.status(200).json({
      message: "Utilisateur authentifié",
      utilisateur: {
        id_utilisateur: utilisateur.id_utilisateur,
        nom: utilisateur.nom,
        prenom: utilisateur.prenom,
        email: utilisateur.email,
        telephone: utilisateur.telephone,
        photo_profil: utilisateur.photo_profil,
        id_role: utilisateur.id_role,
        nom_role: utilisateur.nom_role
      }
    });
  } catch (error) {
    console.error("Erreur récupération utilisateur :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la récupération des informations"
    });
  }
});

// Modifier les informations personnelles
router.put(
  "/me",
  verifierToken,
  upload.single("photo_profil"),
  updateProfile
);

// Modifier le mot de passe
router.patch("/me/password", verifierToken, updatePassword);

module.exports = router;

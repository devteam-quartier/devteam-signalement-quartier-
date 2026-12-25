
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Inscription d'un nouveau citoyen
async function register(req, res) {
  try {
    const { nom, prenom, email, mot_de_passe, telephone } = req.body;

    // Vérifier les champs obligatoires
    if (!nom || !prenom || !email || !mot_de_passe || !telephone) {
      return res.status(400).json({
        message: "Tous les champs obligatoires doivent être remplis"
      });
    }

    // Normaliser les données
    const nomNormalise = nom.trim();
    const prenomNormalise = prenom.trim();
    const emailNormalise = email.trim().toLowerCase();
    const telephoneNormalise = telephone.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalise)) {
      return res.status(400).json({
        message: "Adresse email invalide"
      });
    }

    if (mot_de_passe.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères"
      });
    }

    if (telephoneNormalise.length < 8 || telephoneNormalise.length > 20) {
      return res.status(400).json({
        message: "Le numéro de téléphone doit contenir entre 8 et 20 caractères"
      });
    }

    // Vérifier si l'email existe déjà
    const utilisateurExistant = await pool.query(
      "SELECT id_utilisateur FROM utilisateur WHERE email = $1",
      [emailNormalise]
    );

    if (utilisateurExistant.rows.length > 0) {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée"
      });
    }

    // Récupérer le chemin de la photo si elle a été envoyée
    const photoProfil = req.file
      ? `/uploads/profils/${req.file.filename}`
      : null;

    // Hacher le mot de passe
    const motDePasseHash = await bcrypt.hash(mot_de_passe, 12);

    // Créer automatiquement un compte avec le rôle CITOYEN
    const resultat = await pool.query(
      `INSERT INTO utilisateur
        (nom, prenom, email, mot_de_passe_hash, telephone, photo_profil, id_role)
       SELECT $1, $2, $3, $4, $5, $6, id_role
       FROM role
       WHERE nom_role = 'CITOYEN'
       RETURNING
         id_utilisateur,
         nom,
         prenom,
         email,
         telephone,
         photo_profil,
         date_creation`,
      [
        nomNormalise,
        prenomNormalise,
        emailNormalise,
        motDePasseHash,
        telephoneNormalise,
        photoProfil
      ]
    );

    if (resultat.rows.length === 0) {
      return res.status(500).json({
        message: "Le rôle CITOYEN est introuvable"
      });
    }

    return res.status(201).json({
      message: "Inscription réussie",
      utilisateur: resultat.rows[0]
    });

  } catch (error) {
    console.error("Erreur inscription :", error.message);

    return res.status(500).json({
      message: "Erreur lors de l'inscription"
    });
  }
}

// Connexion d'un utilisateur
async function login(req, res) {
  try {
    const { email, mot_de_passe } = req.body;

    if (!email || !mot_de_passe) {
      return res.status(400).json({
        message: "L'email et le mot de passe sont obligatoires"
      });
    }

    const emailNormalise = email.trim().toLowerCase();

    const resultat = await pool.query(
      `SELECT
          u.id_utilisateur,
          u.nom,
          u.prenom,
          u.email,
          u.telephone,
          u.photo_profil,
          u.mot_de_passe_hash,
          u.id_role,
          u.statut_compte,
          r.nom_role
       FROM utilisateur u
       INNER JOIN role r ON u.id_role = r.id_role
       WHERE u.email = $1`,
      [emailNormalise]
    );

    if (resultat.rows.length === 0) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect"
      });
    }

    const utilisateur = resultat.rows[0];

    if (utilisateur.statut_compte !== "ACTIF") {
      return res.status(403).json({
        message: "Ce compte est désactivé"
      });
    }

    const motDePasseValide = await bcrypt.compare(
      mot_de_passe,
      utilisateur.mot_de_passe_hash
    );

    if (!motDePasseValide) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect"
      });
    }

    const token = jwt.sign(
      {
        id_utilisateur: utilisateur.id_utilisateur,
        id_role: utilisateur.id_role,
        nom_role: utilisateur.nom_role
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.status(200).json({
      message: "Connexion réussie",
      token,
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
    console.error("Erreur connexion :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la connexion"
    });
  }
}

module.exports = { register, login };

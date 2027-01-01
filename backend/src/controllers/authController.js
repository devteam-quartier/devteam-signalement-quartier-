
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Inscription d'un nouveau citoyen
async function register(req, res) {
  try {
    const { nom, prenom, email, mot_de_passe, telephone } = req.body;

    if (!nom || !prenom || !email || !mot_de_passe || !telephone) {
      return res.status(400).json({
        message: "Tous les champs obligatoires doivent être remplis"
      });
    }

    const nomNormalise = nom.trim();
    const prenomNormalise = prenom.trim();
    const emailNormalise = email.trim().toLowerCase();
    const telephoneNormalise = telephone.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalise)) {
      return res.status(400).json({ message: "Adresse email invalide" });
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

    const utilisateurExistant = await pool.query(
      "SELECT id_utilisateur FROM utilisateur WHERE email = $1",
      [emailNormalise]
    );

    if (utilisateurExistant.rows.length > 0) {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée"
      });
    }

    const photoProfil = req.file
      ? `/uploads/profils/${req.file.filename}`
      : null;

    const motDePasseHash = await bcrypt.hash(mot_de_passe, 12);

    const resultat = await pool.query(
      `INSERT INTO utilisateur
        (nom, prenom, email, mot_de_passe_hash, telephone, photo_profil, id_role)
       SELECT $1, $2, $3, $4, $5, $6, id_role
       FROM role
       WHERE nom_role = 'CITOYEN'
       RETURNING
         id_utilisateur, nom, prenom, email, telephone,
         photo_profil, date_creation`,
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
          u.id_utilisateur, u.nom, u.prenom, u.email,
          u.telephone, u.photo_profil, u.mot_de_passe_hash,
          u.id_role, u.statut_compte, r.nom_role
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

// Modifier les informations personnelles du profil
async function updateProfile(req, res) {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;
    const { nom, prenom, email, telephone } = req.body;

    if (!nom?.trim() || !prenom?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: "Le nom, le prénom et l'email sont obligatoires"
      });
    }

    const nomNormalise = nom.trim();
    const prenomNormalise = prenom.trim();
    const emailNormalise = email.trim().toLowerCase();
    const telephoneNormalise = telephone?.trim() || null;

    if (nomNormalise.length > 100 || prenomNormalise.length > 100) {
      return res.status(400).json({
        message: "Le nom et le prénom ne doivent pas dépasser 100 caractères"
      });
    }

    if (emailNormalise.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalise)) {
      return res.status(400).json({
        message: "Adresse email invalide"
      });
    }

    if (telephoneNormalise &&
        (telephoneNormalise.length < 8 || telephoneNormalise.length > 20)) {
      return res.status(400).json({
        message: "Le numéro de téléphone doit contenir entre 8 et 20 caractères"
      });
    }

    const emailExistant = await pool.query(
      `SELECT id_utilisateur FROM utilisateur
       WHERE email = $1 AND id_utilisateur <> $2`,
      [emailNormalise, idUtilisateur]
    );

    if (emailExistant.rows.length > 0) {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée"
      });
    }

    const photoProfil = req.file
      ? `/uploads/profils/${req.file.filename}`
      : undefined;

    const resultat = await pool.query(
      `UPDATE utilisateur
       SET nom = $1,
           prenom = $2,
           email = $3,
           telephone = $4,
           photo_profil = COALESCE($5, photo_profil)
       WHERE id_utilisateur = $6
       RETURNING id_utilisateur, nom, prenom, email,
                 telephone, photo_profil, id_role`,
      [
        nomNormalise,
        prenomNormalise,
        emailNormalise,
        telephoneNormalise,
        photoProfil || null,
        idUtilisateur
      ]
    );

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        message: "Utilisateur introuvable"
      });
    }

    return res.status(200).json({
      message: "Profil mis à jour avec succès",
      utilisateur: resultat.rows[0]
    });
  } catch (error) {
    console.error("Erreur modification profil :", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Cette adresse email est déjà utilisée"
      });
    }

    return res.status(500).json({
      message: "Erreur lors de la modification du profil"
    });
  }
}

// Modifier le mot de passe
async function updatePassword(req, res) {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;
    const { ancien_mot_de_passe, nouveau_mot_de_passe, confirmation_mot_de_passe } = req.body;

    if (!ancien_mot_de_passe || !nouveau_mot_de_passe || !confirmation_mot_de_passe) {
      return res.status(400).json({
        message: "Tous les champs du mot de passe sont obligatoires"
      });
    }

    if (nouveau_mot_de_passe.length < 8) {
      return res.status(400).json({
        message: "Le nouveau mot de passe doit contenir au moins 8 caractères"
      });
    }

    if (nouveau_mot_de_passe !== confirmation_mot_de_passe) {
      return res.status(400).json({
        message: "La confirmation du mot de passe ne correspond pas"
      });
    }

    const resultat = await pool.query(
      "SELECT mot_de_passe_hash FROM utilisateur WHERE id_utilisateur = $1",
      [idUtilisateur]
    );

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        message: "Utilisateur introuvable"
      });
    }

    const ancienValide = await bcrypt.compare(
      ancien_mot_de_passe,
      resultat.rows[0].mot_de_passe_hash
    );

    if (!ancienValide) {
      return res.status(401).json({
        message: "L'ancien mot de passe est incorrect"
      });
    }

    const nouveauHash = await bcrypt.hash(nouveau_mot_de_passe, 12);

    await pool.query(
      "UPDATE utilisateur SET mot_de_passe_hash = $1 WHERE id_utilisateur = $2",
      [nouveauHash, idUtilisateur]
    );

    return res.status(200).json({
      message: "Mot de passe modifié avec succès"
    });
  } catch (error) {
    console.error("Erreur modification mot de passe :", error.message);
    return res.status(500).json({
      message: "Erreur lors de la modification du mot de passe"
    });
  }
}

module.exports = {
  register,
  login,
  updateProfile,
  updatePassword
};

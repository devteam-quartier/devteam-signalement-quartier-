
const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

// Supprimer la photo envoyée si le signalement n'est pas enregistré
function supprimerPhoto(req) {
  if (!req.file) return;

  const uploadedFile = path.join(
    __dirname,
    "../../uploads/signalements",
    req.file.filename
  );

  if (fs.existsSync(uploadedFile)) {
    fs.unlinkSync(uploadedFile);
  }
}

// Récupérer les catégories actives
exports.getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id_categorie, nom_categorie
       FROM categorie
       WHERE actif = true
       ORDER BY id_categorie`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Erreur catégories :", error);

    res.status(500).json({
      message: "Impossible de récupérer les catégories."
    });
  }
};

// Récupérer les quartiers actifs
exports.getQuartiers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id_quartier, nom_quartier
       FROM quartier
       WHERE actif = true
       ORDER BY nom_quartier`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Erreur quartiers :", error);

    res.status(500).json({
      message: "Impossible de récupérer les quartiers."
    });
  }
};

// Créer un signalement
exports.createReport = async (req, res) => {
  let client = null;
  let transactionStarted = false;

  try {
    const {
      titre,
      description,
      categorie,
      id_quartier,
      adresse,
      latitude,
      longitude,
      identite_publique
    } = req.body;

    const idUtilisateur = req.utilisateur?.id_utilisateur;

    // Vérifier les champs obligatoires
    if (
      !idUtilisateur ||
      !titre?.trim() ||
      !description?.trim() ||
      !categorie ||
      !id_quartier ||
      latitude === undefined ||
      latitude === "" ||
      longitude === undefined ||
      longitude === ""
    ) {
      supprimerPhoto(req);

      return res.status(400).json({
        message: "Veuillez remplir tous les champs obligatoires."
      });
    }

    const lat = Number(latitude);
    const lon = Number(longitude);
    const quartierId = Number(id_quartier);

    // Vérifier les coordonnées et le quartier
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180 ||
      !Number.isInteger(quartierId) ||
      quartierId <= 0
    ) {
      supprimerPhoto(req);

      return res.status(400).json({
        message: "La localisation ou le quartier est invalide."
      });
    }

    client = await pool.connect();

    // Vérifier la catégorie
    const categorieResult = await client.query(
      `SELECT id_categorie
       FROM categorie
       WHERE nom_categorie = $1
       AND actif = true`,
      [categorie]
    );

    if (categorieResult.rows.length === 0) {
      supprimerPhoto(req);

      return res.status(400).json({
        message: "La catégorie sélectionnée est invalide."
      });
    }

    // Vérifier le quartier
    const quartierResult = await client.query(
      `SELECT id_quartier
       FROM quartier
       WHERE id_quartier = $1
       AND actif = true`,
      [quartierId]
    );

    if (quartierResult.rows.length === 0) {
      supprimerPhoto(req);

      return res.status(400).json({
        message: "Le quartier sélectionné est invalide."
      });
    }

    // Début de la transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // Insérer le signalement
    const signalementResult = await client.query(
      `INSERT INTO signalement (
        titre,
        description,
        identite_publique,
        id_utilisateur,
        id_categorie
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id_signalement, date_creation, statut`,
      [
        titre.trim(),
        description.trim(),
        identite_publique !== "false",
        idUtilisateur,
        categorieResult.rows[0].id_categorie
      ]
    );

    const signalement = signalementResult.rows[0];

    // Insérer la localisation
    await client.query(
      `INSERT INTO localisation (
        latitude,
        longitude,
        adresse,
        id_quartier,
        id_signalement
      )
      VALUES ($1, $2, $3, $4, $5)`,
      [
        lat,
        lon,
        adresse?.trim() || null,
        quartierId,
        signalement.id_signalement
      ]
    );

    let photoPath = null;

    // Insérer la photo si elle existe
    if (req.file) {
      photoPath = `/uploads/signalements/${req.file.filename}`;

      await client.query(
        `INSERT INTO photo (
          chemin_fichier,
          type_photo,
          id_signalement,
          id_utilisateur
        )
        VALUES ($1, 'INITIALE', $2, $3)`,
        [
          photoPath,
          signalement.id_signalement,
          idUtilisateur
        ]
      );
    }

    // Valider toutes les insertions
    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      message: "Signalement enregistré avec succès.",
      signalement: {
        id: signalement.id_signalement,
        title: titre.trim(),
        description: description.trim(),
        category: categorie,
        address: adresse?.trim() || "",
        neighborhood: quartierResult.rows[0].id_quartier,
        latitude: lat,
        longitude: lon,
        status: signalement.statut,
        createdAt: signalement.date_creation,
        photo: photoPath
      }
    });

  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Erreur ROLLBACK :", rollbackError);
      }
    }

    supprimerPhoto(req);

    console.error("Erreur création signalement :", error);

    return res.status(500).json({
      message: "Une erreur est survenue lors de l'enregistrement."
    });

  } finally {
    if (client) {
      client.release();
    }
  }
};


// Récupérer les signalements du citoyen connecté
exports.getMyReports = async (req, res) => {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;

    const result = await pool.query(
      `SELECT
        s.id_signalement,
        s.titre,
        s.description,
        s.statut,
        s.date_creation,
        s.identite_publique,
        c.nom_categorie,
        l.adresse,
        l.latitude,
        l.longitude,
        q.nom_quartier,
        p.chemin_fichier
      FROM signalement s
      INNER JOIN categorie c
        ON s.id_categorie = c.id_categorie
      LEFT JOIN localisation l
        ON s.id_signalement = l.id_signalement
      LEFT JOIN quartier q
        ON l.id_quartier = q.id_quartier
      LEFT JOIN photo p
        ON s.id_signalement = p.id_signalement
        AND p.type_photo = 'INITIALE'
      WHERE s.id_utilisateur = $1
      ORDER BY s.date_creation DESC`,
      [idUtilisateur]
    );

    const signalements = result.rows.map((row) => ({
      id: row.id_signalement,
      title: row.titre,
      description: row.description,
      status: row.statut,
      createdAt: row.date_creation,
      category: row.nom_categorie,
      address: row.adresse || "",
      latitude: row.latitude,
      longitude: row.longitude,
      neighborhood: row.nom_quartier || "",
      photo: row.chemin_fichier || null,
      publicIdentity: row.identite_publique
    }));

    return res.status(200).json(signalements);

  } catch (error) {
    console.error("Erreur récupération des signalements :", error);

    return res.status(500).json({
      message: "Impossible de récupérer vos signalements."
    });
  }
};

// ==========================================
// COMMENTAIRES PUBLICS D'UN SIGNALEMENT
// ==========================================

exports.getPublicComments = async (req, res) => {
  try {
    const idSignalement = Number(req.params.id);

    if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
      return res.status(400).json({
        message: "Identifiant du signalement invalide."
      });
    }

    const result = await pool.query(
      `SELECT
        c.id_commentaire,
        c.contenu,
        c.date_creation,
        u.nom,
        u.prenom
       FROM commentaire c
       INNER JOIN utilisateur u
         ON c.id_utilisateur = u.id_utilisateur
       WHERE c.id_signalement = $1
         AND c.type_commentaire = 'PUBLIC'
       ORDER BY c.date_creation ASC`,
      [idSignalement]
    );

    return res.status(200).json(
      result.rows.map((row) => ({
        id: row.id_commentaire,
        contenu: row.contenu,
        date: row.date_creation,
        auteur: `${row.prenom || ""} ${row.nom || ""}`.trim() || "Citoyen"
      }))
    );
  } catch (error) {
    console.error("Erreur récupération commentaires :", error);

    return res.status(500).json({
      message: "Impossible de récupérer les commentaires."
    });
  }
};


// Ajouter un commentaire public
exports.createPublicComment = async (req, res) => {
  try {
    const idSignalement = Number(req.params.id);
    const idUtilisateur = req.utilisateur?.id_utilisateur;
    const contenu = typeof req.body.contenu === "string"
      ? req.body.contenu.trim()
      : "";

    if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
      return res.status(400).json({
        message: "Identifiant du signalement invalide."
      });
    }

    if (!idUtilisateur) {
      return res.status(401).json({
        message: "Vous devez être connecté."
      });
    }

    if (!contenu || contenu.length > 1000) {
      return res.status(400).json({
        message: "Le commentaire doit contenir entre 1 et 1000 caractères."
      });
    }

    const signalement = await pool.query(
      `SELECT id_signalement
       FROM signalement
       WHERE id_signalement = $1`,
      [idSignalement]
    );

    if (signalement.rows.length === 0) {
      return res.status(404).json({
        message: "Signalement introuvable."
      });
    }

    const result = await pool.query(
      `INSERT INTO commentaire (
        contenu,
        type_commentaire,
        id_signalement,
        id_utilisateur
      )
      VALUES ($1, 'PUBLIC', $2, $3)
      RETURNING id_commentaire, contenu, date_creation`,
      [contenu, idSignalement, idUtilisateur]
    );

    const utilisateur = await pool.query(
      `SELECT nom, prenom
       FROM utilisateur
       WHERE id_utilisateur = $1`,
      [idUtilisateur]
    );

    const auteur = utilisateur.rows[0];

    return res.status(201).json({
      message: "Commentaire ajouté avec succès.",
      commentaire: {
        id: result.rows[0].id_commentaire,
        contenu: result.rows[0].contenu,
        date: result.rows[0].date_creation,
        auteur: `${auteur?.prenom || ""} ${auteur?.nom || ""}`.trim() || "Citoyen"
      }
    });
  } catch (error) {
    console.error("Erreur ajout commentaire :", error);

    return res.status(500).json({
      message: "Impossible d'ajouter le commentaire."
    });
  }
};


// ==========================================
// SOUTIENS D'UN SIGNALEMENT
// ==========================================

// Récupérer le nombre de soutiens et l'état du citoyen
exports.getSupportInfo = async (req, res) => {
  try {
    const idSignalement = Number(req.params.id);
    const idUtilisateur = req.utilisateur?.id_utilisateur;

    if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
      return res.status(400).json({
        message: "Identifiant du signalement invalide."
      });
    }

    const result = await pool.query(
      `SELECT
        COUNT(*)::INTEGER AS nombre,
        BOOL_OR(id_citoyen = $2) AS soutenu
       FROM soutien
       WHERE id_signalement = $1`,
      [idSignalement, idUtilisateur]
    );

    const exists = await pool.query(
      `SELECT id_signalement
       FROM signalement
       WHERE id_signalement = $1`,
      [idSignalement]
    );

    if (exists.rows.length === 0) {
      return res.status(404).json({
        message: "Signalement introuvable."
      });
    }

    return res.status(200).json({
      nombre: result.rows[0].nombre || 0,
      soutenu: result.rows[0].soutenu === true
    });
  } catch (error) {
    console.error("Erreur récupération soutiens :", error);

    return res.status(500).json({
      message: "Impossible de récupérer les soutiens."
    });
  }
};


// Ajouter ou retirer le soutien du citoyen
exports.toggleSupport = async (req, res) => {
  try {
    const idSignalement = Number(req.params.id);
    const idUtilisateur = req.utilisateur?.id_utilisateur;

    if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
      return res.status(400).json({
        message: "Identifiant du signalement invalide."
      });
    }

    if (!idUtilisateur) {
      return res.status(401).json({
        message: "Vous devez être connecté."
      });
    }

    const signalement = await pool.query(
      `SELECT id_signalement
       FROM signalement
       WHERE id_signalement = $1`,
      [idSignalement]
    );

    if (signalement.rows.length === 0) {
      return res.status(404).json({
        message: "Signalement introuvable."
      });
    }

    // Si le soutien existe, le retirer.
    const deleted = await pool.query(
      `DELETE FROM soutien
       WHERE id_citoyen = $1
         AND id_signalement = $2
       RETURNING id_soutien`,
      [idUtilisateur, idSignalement]
    );

    let soutenu = false;

    // Sinon, ajouter le soutien.
    if (deleted.rows.length === 0) {
      await pool.query(
        `INSERT INTO soutien (id_citoyen, id_signalement)
         VALUES ($1, $2)
         ON CONFLICT (id_citoyen, id_signalement) DO NOTHING`,
        [idUtilisateur, idSignalement]
      );

      soutenu = true;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*)::INTEGER AS nombre
       FROM soutien
       WHERE id_signalement = $1`,
      [idSignalement]
    );

    return res.status(200).json({
      soutenu,
      nombre: countResult.rows[0].nombre || 0,
      message: soutenu
        ? "Votre soutien a été enregistré."
        : "Votre soutien a été retiré."
    });
  } catch (error) {
    console.error("Erreur modification soutien :", error);

    return res.status(500).json({
      message: "Impossible de modifier votre soutien."
    });
  }
};

// ==========================================
// RÉCUPÉRER LES SIGNALEMENTS POUR LA CARTE
// ==========================================

exports.getMapReports = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        s.id_signalement,
        s.titre,
        s.description,
        s.statut,
        s.date_creation,
        c.nom_categorie,
        l.latitude,
        l.longitude,
        l.adresse,
        q.nom_quartier,
        (
          SELECT p.chemin_fichier
          FROM photo p
          WHERE p.id_signalement = s.id_signalement
            AND p.type_photo = 'INITIALE'
          LIMIT 1
        ) AS photo
      FROM signalement s
      INNER JOIN categorie c
        ON s.id_categorie = c.id_categorie
      INNER JOIN localisation l
        ON s.id_signalement = l.id_signalement
      LEFT JOIN quartier q
        ON l.id_quartier = q.id_quartier
      WHERE s.statut NOT IN ('SIGNALE', 'REJETE')
      ORDER BY s.date_creation DESC`
    );

    const signalements = result.rows.map((row) => ({
      id: row.id_signalement,
      title: row.titre,
      description: row.description,
      status: row.statut,
      createdAt: row.date_creation,
      category: row.nom_categorie,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      address: row.adresse || "",
      neighborhood: row.nom_quartier || "",
      photo: row.photo || null
    }));

    return res.status(200).json(signalements);

  } catch (error) {
    console.error("Erreur récupération carte :", error);

    return res.status(500).json({
      message: "Impossible de récupérer les signalements de la carte."
    });
  }
};


exports.getPublicReport = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT
        s.id_signalement,
        s.titre,
        s.description,
        s.statut,
        s.date_creation,
        c.nom_categorie,
        l.latitude,
        l.longitude,
        l.adresse,
        q.nom_quartier,
        (
          SELECT p.chemin_fichier
          FROM photo p
          WHERE p.id_signalement = s.id_signalement
            AND p.type_photo = 'INITIALE'
          LIMIT 1
        ) AS photo
      FROM signalement s
      INNER JOIN categorie c
        ON s.id_categorie = c.id_categorie
      INNER JOIN localisation l
        ON s.id_signalement = l.id_signalement
      LEFT JOIN quartier q
        ON l.id_quartier = q.id_quartier
      WHERE s.id_signalement = $1
        AND (s.statut NOT IN ('SIGNALE', 'REJETE') OR s.id_utilisateur = $2)`,
      [id, req.utilisateur.id_utilisateur]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Signalement introuvable ou indisponible."
      });
    }

    const row = result.rows[0];

    // Récupérer toutes les photos d'intervention
    const photosResult = await pool.query(
      `SELECT chemin_fichier
      FROM photo
      WHERE id_signalement = $1
        AND type_photo = 'INTERVENTION'`,
      [id]
    );

    return res.status(200).json({
      id: row.id_signalement,
      title: row.titre,
      description: row.description,
      status: row.statut,
      createdAt: row.date_creation,
      category: row.nom_categorie,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      address: row.adresse || "",
      neighborhood: row.nom_quartier || "",
      photo: row.photo || null,
      photosIntervention: photosResult.rows.map(
        (photo) => photo.chemin_fichier
      )
    });

  } catch (error) {
    console.error("Erreur récupération détail signalement :", error);

    return res.status(500).json({
      message: "Impossible de récupérer le détail du signalement."
    });
  }
};

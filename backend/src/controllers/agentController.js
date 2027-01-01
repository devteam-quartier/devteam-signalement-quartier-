const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

// Consulter les signalements affectés à l'agent connecté
const consulterSignalements = async (req, res) => {
  try {
    const idAgent = req.utilisateur.id_utilisateur;

    const resultat = await pool.query(
      `SELECT
          a.id_affectation,
          a.date_affectation,
          a.priorite,
          a.delai_cible,
          s.id_signalement,
          s.titre,
          s.description,
          s.date_creation,
          s.statut,
          c.nom_categorie,
          st.id_service,
          st.nom_service,
          l.latitude,
          l.longitude,
          l.adresse,
          q.nom_quartier
       FROM affectation a
       INNER JOIN signalement s
          ON a.id_signalement = s.id_signalement
       LEFT JOIN categorie c
          ON s.id_categorie = c.id_categorie
       LEFT JOIN service_technique st
          ON a.id_service = st.id_service
       LEFT JOIN localisation l
          ON s.id_signalement = l.id_signalement
       LEFT JOIN quartier q
          ON l.id_quartier = q.id_quartier
       WHERE a.id_agent = $1
         AND a.date_fin IS NULL
       ORDER BY a.date_affectation DESC`,
      [idAgent]
    );

    return res.status(200).json({
      message: "Signalements affectés récupérés avec succès.",
      nombre: resultat.rows.length,
      signalements: resultat.rows
    });
  } catch (error) {
    console.error("Erreur consultation des affectations :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la récupération des signalements."
    });
  }
};

// Prendre en charge un signalement affecté à l'agent connecté
const prendreEnCharge = async (req, res) => {
  const idAgent = req.utilisateur.id_utilisateur;
  const idSignalement = Number(req.params.id);

  if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
    return res.status(400).json({
      message: "Identifiant du signalement invalide."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Vérifier que le signalement est bien affecté à cet agent
    const affectation = await client.query(
      `SELECT s.id_signalement, s.statut
       FROM affectation a
       INNER JOIN signalement s
          ON a.id_signalement = s.id_signalement
       WHERE a.id_signalement = $1
         AND a.id_agent = $2
         AND a.date_fin IS NULL
       FOR UPDATE OF a, s`,
      [idSignalement, idAgent]
    );

    if (affectation.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Ce signalement ne vous est pas affecté ou n'est plus actif."
      });
    }

    const ancienStatut = affectation.rows[0].statut;

    if (ancienStatut !== "VALIDE") {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: `Impossible de prendre en charge ce signalement. Son statut actuel est : ${ancienStatut}.`
      });
    }

    // Mettre à jour le statut du signalement
    await client.query(
      `UPDATE signalement
       SET statut = 'PRIS_EN_CHARGE'
       WHERE id_signalement = $1`,
      [idSignalement]
    );

    // Enregistrer le changement dans l'historique
    await client.query(
      `INSERT INTO historique_statut
       (ancien_statut, nouveau_statut, motif, id_signalement, id_utilisateur)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        ancienStatut,
        "PRIS_EN_CHARGE",
        "Signalement pris en charge par l'agent technique.",
        idSignalement,
        idAgent
      ]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Signalement pris en charge avec succès.",
      statut: "PRIS_EN_CHARGE"
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erreur prise en charge :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la prise en charge du signalement."
    });
  } finally {
    client.release();
  }
};


// Modifier le statut d'un signalement affecté à l'agent
const modifierStatut = async (req, res) => {
  const idAgent = req.utilisateur.id_utilisateur;
  const idSignalement = Number(req.params.id);
  const { statut, motif } = req.body;

  if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
    return res.status(400).json({
      message: "Identifiant du signalement invalide."
    });
  }

  const nouveauxStatuts = {
    PRIS_EN_CHARGE: "EN_COURS",
    EN_COURS: "RESOLU"
  };

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Vérifier l'affectation et récupérer le statut actuel
    const resultat = await client.query(
      `SELECT s.statut
       FROM affectation a
       INNER JOIN signalement s
          ON a.id_signalement = s.id_signalement
       WHERE a.id_signalement = $1
         AND a.id_agent = $2
         AND a.date_fin IS NULL
       FOR UPDATE OF a, s`,
      [idSignalement, idAgent]
    );

    if (resultat.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Ce signalement ne vous est pas affecté ou n'est plus actif."
      });
    }

    const ancienStatut = resultat.rows[0].statut;
    const statutAutorise = nouveauxStatuts[ancienStatut];

    // Vérifier la transition autorisée
    if (!statutAutorise || statut !== statutAutorise) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: `Transition impossible : ${ancienStatut} vers ${statut}.`
      });
    }

    // Mettre à jour le statut
    await client.query(
      `UPDATE signalement
       SET statut = $1
       WHERE id_signalement = $2`,
      [statut, idSignalement]
    );

    // Enregistrer le changement dans l'historique
    await client.query(
      `INSERT INTO historique_statut
       (ancien_statut, nouveau_statut, motif, id_signalement, id_utilisateur)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        ancienStatut,
        statut,
        motif || null,
        idSignalement,
        idAgent
      ]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Statut du signalement modifié avec succès.",
      statut
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Erreur modification statut :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la modification du statut."
    });

  } finally {
    client.release();
  }
};

// Ajouter une photo après intervention
const ajouterPhotoIntervention = async (req, res) => {
  const idAgent = req.utilisateur.id_utilisateur;
  const idSignalement = Number(req.params.id);

  // Supprimer le fichier envoyé si l'opération échoue
  const supprimerPhoto = () => {
    if (req.file) {
      const chemin = path.join(
        __dirname,
        "../../uploads/interventions",
        req.file.filename
      );

      fs.unlink(chemin, (error) => {
        if (error) {
          console.error("Erreur suppression photo :", error.message);
        }
      });
    }
  };

  if (!Number.isInteger(idSignalement) || idSignalement <= 0) {
    supprimerPhoto();

    return res.status(400).json({
      message: "Identifiant du signalement invalide."
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: "Veuillez sélectionner une photo d'intervention."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Vérifier que le signalement est toujours affecté à cet agent
    const affectation = await client.query(
      `SELECT s.id_signalement
       FROM affectation a
       INNER JOIN signalement s
          ON a.id_signalement = s.id_signalement
       WHERE a.id_signalement = $1
         AND a.id_agent = $2
         AND a.date_fin IS NULL
       FOR UPDATE OF a, s`,
      [idSignalement, idAgent]
    );

    if (affectation.rows.length === 0) {
      await client.query("ROLLBACK");
      supprimerPhoto();

      return res.status(404).json({
        message: "Ce signalement ne vous est pas affecté ou n'est plus actif."
      });
    }

    // Enregistrer la photo dans la base de données
    const cheminPhoto = `/uploads/interventions/${req.file.filename}`;

    const resultat = await client.query(
      `INSERT INTO photo
       (chemin_fichier, type_photo, id_signalement, id_utilisateur)
       VALUES ($1, 'APRES_INTERVENTION', $2, $3)
       RETURNING chemin_fichier, type_photo, id_signalement, id_utilisateur`,
      [cheminPhoto, idSignalement, idAgent]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Photo d'intervention ajoutée avec succès.",
      photo: resultat.rows[0]
    });

  } catch (error) {
    await client.query("ROLLBACK");
    supprimerPhoto();

    console.error("Erreur ajout photo intervention :", error.message);

    return res.status(500).json({
      message: "Erreur lors de l'ajout de la photo d'intervention."
    });

  } finally {
    client.release();
  }
};

// Consulter le service technique associé à l'agent connecté
const consulterService = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id_service, nom_service, description
       FROM service_technique
       WHERE id_agent = $1
       ORDER BY nom_service`,
      [req.utilisateur.id_utilisateur]
    );

    return res.status(200).json({ services: rows });
  } catch (error) {
    console.error("Erreur consultation du service :", error.message);
    return res.status(500).json({ message: "Erreur lors de la récupération du service." });
  }
};

module.exports = {
  consulterService,
  consulterSignalements,
  prendreEnCharge,
  modifierStatut,
  ajouterPhotoIntervention
};
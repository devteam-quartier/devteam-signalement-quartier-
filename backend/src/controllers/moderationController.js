// Signalements : tableau de bord, file, vérification, photos (MOD-01 à 07)
const fs = require("fs");
const path = require("path");
const pool = require("../config/db");
const {
  ErreurMetier, gerer, transaction, notifier, journaliser, lireJournal, idValide, texteRequis
} = require("../services/moderationService");
const { motsDetectes } = require("../utils/texte");

// L'identité d'un auteur anonyme reste masquée, y compris ici
const SELECT_SIGNALEMENT = `
  SELECT s.id_signalement AS id, s.titre, s.description, s.statut, s.date_creation AS date,
         s.id_utilisateur AS "idCitoyen", s.identite_publique AS "identitePublique",
         CASE WHEN s.identite_publique THEN u.prenom || ' ' || u.nom
              ELSE 'Citoyen anonyme' END AS citoyen,
         CASE WHEN s.identite_publique THEN u.photo_profil END AS avatar,
         c.nom_categorie AS categorie, q.nom_quartier AS quartier, l.adresse,
         l.latitude::float AS latitude, l.longitude::float AS longitude,
         (SELECT p.chemin_fichier FROM photo p
           WHERE p.id_signalement = s.id_signalement AND p.type_photo = 'INITIALE'
           LIMIT 1) AS photo,
         (SELECT COUNT(*)::int FROM soutien st
           WHERE st.id_signalement = s.id_signalement) AS soutiens,
         (s.statut = 'SIGNALE' AND (
            s.date_creation < LOCALTIMESTAMP - INTERVAL '48 hours'
            OR c.nom_categorie IN ('EAU', 'ASSAINISSEMENT')
            OR (s.titre || ' ' || s.description) ILIKE '%danger%')) AS urgent
    FROM signalement s
    JOIN utilisateur u ON u.id_utilisateur = s.id_utilisateur
    JOIN categorie c ON c.id_categorie = s.id_categorie
    LEFT JOIN localisation l ON l.id_signalement = s.id_signalement
    LEFT JOIN quartier q ON q.id_quartier = l.id_quartier`;

// L'identifiant interne du citoyen n'est jamais envoyé au navigateur
const sansId = ({ idCitoyen: _id, ...signalement }) => signalement;

async function trouver(db, id, verrou = false) {
  if (verrou) {
    await db.query("SELECT 1 FROM signalement WHERE id_signalement = $1 FOR UPDATE", [id]);
  }
  const { rows } = await db.query(`${SELECT_SIGNALEMENT} WHERE s.id_signalement = $1`, [id]);
  if (!rows[0]) throw new ErreurMetier(404, "Signalement introuvable.");
  return rows[0];
}

// Change le statut et garde la trace dans historique_statut, moderation et le journal
// Toute décision notifie obligatoirement le citoyen, dans la même transaction
async function decider(db, signalement, statut, idModerateur, motif = null, message = null) {
  await db.query("UPDATE signalement SET statut = $1 WHERE id_signalement = $2", [
    statut, signalement.id
  ]);
  await db.query(
    `INSERT INTO historique_statut
       (ancien_statut, nouveau_statut, motif, id_signalement, id_utilisateur)
     VALUES ($1, $2, $3, $4, $5)`,
    [signalement.statut, statut, motif, signalement.id, idModerateur]
  );
  await db.query(
    `INSERT INTO moderation (decision, motif, id_signalement, id_moderateur)
     VALUES ($1, $2, $3, $4)`,
    [statut, motif, signalement.id, idModerateur]
  );
  await journaliser(db, idModerateur, {
    action: statut === "VALIDE" ? "Signalement validé" : "Signalement rejeté",
    type: "signalement", cible: signalement.titre, motif,
    ancien: signalement.statut, nouveau: statut
  }, signalement.id);

  await db.query(
    `UPDATE notification SET lu = TRUE
      WHERE id_signalement = $1 AND type_notification = 'MOD_SIGNALEMENT'`,
    [signalement.id]
  );

  const valide = statut === "VALIDE";
  const texte = message || (valide
    ? `Votre signalement « ${signalement.titre} » est accepté et publié dans l'accueil.` +
      (motif ? ` Message du modérateur : ${motif}` : "")
    : `Votre signalement « ${signalement.titre} » a été refusé. Motif : ${motif}`);
  await notifier(db, signalement.idCitoyen,
    valide ? "Signalement validé" : "Signalement rejeté", texte, signalement.id);
}

function exigerEnAttente(signalement) {
  if (signalement.statut !== "SIGNALE") {
    throw new ErreurMetier(409, "Ce signalement a déjà été traité.");
  }
}

exports.tableauDeBord = gerer(async () => {
  const [liste, stats, categories, journal] = await Promise.all([
    pool.query(`${SELECT_SIGNALEMENT} WHERE s.statut = 'SIGNALE'
                ORDER BY urgent DESC, s.date_creation DESC`),
    pool.query(
      `SELECT COUNT(*) FILTER (WHERE decision = 'VALIDE')::int AS valides,
              COUNT(*) FILTER (WHERE decision = 'REJETE')::int AS rejetes
         FROM moderation WHERE date_moderation >= CURRENT_DATE`
    ),
    pool.query(
      `SELECT c.nom_categorie AS categorie, COUNT(*)::int AS total
         FROM signalement s JOIN categorie c ON c.id_categorie = s.id_categorie
        GROUP BY 1 ORDER BY 2 DESC`
    ),
    lireJournal()
  ]);
  return {
    enAttente: liste.rows.length,
    prioritaires: liste.rows.filter((s) => s.urgent).length,
    ...stats.rows[0],
    recents: liste.rows.slice(0, 5).map(sansId),
    categories: categories.rows,
    activite: journal.slice(0, 6)
  };
});

exports.listerSignalements = gerer(async () => {
  const { rows } = await pool.query(`${SELECT_SIGNALEMENT} ORDER BY s.date_creation DESC`);
  return rows.map(sansId);
});

exports.detail = gerer(async (req) => {
  const id = idValide(req.params.id);
  const signalement = await trouver(pool, id);
  const historique = await pool.query(
    `SELECT ancien_statut AS ancien, nouveau_statut AS nouveau,
            date_changement AS date, motif
       FROM historique_statut WHERE id_signalement = $1 ORDER BY date_changement`,
    [id]
  );
  const reponses = await pool.query(
    `SELECT contenu, date_creation AS date FROM commentaire
      WHERE id_signalement = $1 AND id_utilisateur = $2 AND type_commentaire = 'PUBLIC'
      ORDER BY date_creation`,
    [id, signalement.idCitoyen]
  );
  return {
    ...sansId(signalement),
    motsDetectes: motsDetectes(`${signalement.titre} ${signalement.description}`),
    historique: historique.rows,
    reponses: reponses.rows
  };
});

exports.valider = gerer((req) =>
  transaction(async (db) => {
    const signalement = await trouver(db, idValide(req.params.id), true);
    exigerEnAttente(signalement);
    const message = req.body?.message ? texteRequis(req.body.message, "Message") : null;
    await decider(db, signalement, "VALIDE", req.utilisateur.id_utilisateur, message);
  })
);

exports.rejeter = gerer((req) => {
  const raison = texteRequis(req.body.motif, "Motif du rejet");
  const explication = texteRequis(req.body.explication, "Explication");
  const motif = `${raison} : ${explication}`;

  return transaction(async (db) => {
    const signalement = await trouver(db, idValide(req.params.id), true);
    exigerEnAttente(signalement);
    await decider(db, signalement, "REJETE", req.utilisateur.id_utilisateur, motif);
  });
});

exports.demanderPrecisions = gerer((req) => {
  const raison = texteRequis(req.body.raison, "Raison");
  const question = texteRequis(req.body.question, "Question");

  return transaction(async (db) => {
    const signalement = await trouver(db, idValide(req.params.id), true);
    exigerEnAttente(signalement);
    await notifier(db, signalement.idCitoyen, "Précisions demandées",
      `À propos de « ${signalement.titre} » : ${question} (répondez en commentaire sur le signalement)`,
      signalement.id);
    await journaliser(db, req.utilisateur.id_utilisateur, {
      action: "Précisions demandées", type: "signalement",
      cible: signalement.titre, motif: `${raison} : ${question}`
    }, signalement.id);
  });
});

// Suppression définitive : la base n'a pas de cascade, on supprime les lignes liées
exports.supprimer = gerer(async (req) => {
  const motif = texteRequis(req.body.motif, "Motif de la suppression");

  const fichiers = await transaction(async (db) => {
    const signalement = await trouver(db, idValide(req.params.id), true);
    const id = [signalement.id];
    const photos = await db.query(
      "SELECT chemin_fichier FROM photo WHERE id_signalement = $1", id);

    // Les notifications du citoyen et le journal sont conservés, sans le lien
    await db.query(
      `DELETE FROM notification WHERE id_signalement = $1
          AND type_notification IN ('MOD_SIGNALEMENT', 'DENONCIATION')`, id);
    await db.query("UPDATE notification SET id_signalement = NULL WHERE id_signalement = $1", id);
    await db.query(
      "DELETE FROM signalement_similaire WHERE id_signalement_1 = $1 OR id_signalement_2 = $1", id);
    // moderation est supprimée avant photo (clé étrangère)
    for (const table of ["moderation", "photo", "affectation", "commentaire",
      "historique_statut", "localisation", "soutien", "signalement"]) {
      await db.query(`DELETE FROM ${table} WHERE id_signalement = $1`, id);
    }

    await notifier(db, signalement.idCitoyen, "Signalement supprimé",
      `Votre signalement « ${signalement.titre} » a été supprimé. Motif : ${motif}`);
    await journaliser(db, req.utilisateur.id_utilisateur, {
      action: "Signalement supprimé", type: "signalement",
      cible: `n°${signalement.id} : ${signalement.titre}`, motif
    });
    return photos.rows.map((p) => p.chemin_fichier);
  });

  await Promise.all(fichiers.map((f) => fs.promises.rm(
    path.join(__dirname, "../../uploads/signalements", path.basename(f)), { force: true })));
});

// ---------- Photos : visages et plaques (MOD-07) ----------
exports.photos = gerer(async () => {
  const [photos, journal] = await Promise.all([
    pool.query(
      `SELECT p.id_photo AS id, p.chemin_fichier AS photo, p.date_ajout AS date,
              s.id_signalement AS "idSignalement", s.titre, s.statut,
              c.nom_categorie AS categorie,
              CASE WHEN s.identite_publique THEN u.prenom || ' ' || u.nom
                   ELSE 'Citoyen anonyme' END AS citoyen
         FROM photo p
         JOIN signalement s ON s.id_signalement = p.id_signalement
         JOIN categorie c ON c.id_categorie = s.id_categorie
         JOIN utilisateur u ON u.id_utilisateur = s.id_utilisateur
        WHERE p.type_photo = 'INITIALE' AND s.statut <> 'REJETE'
        ORDER BY p.date_ajout DESC`
    ),
    lireJournal()
  ]);
  const vues = new Set(journal.filter((j) => j.type === "photo").map((j) => j.ref));
  const rejets = journal.filter((j) => j.type === "photo" && j.anomalie);
  return {
    aVerifier: photos.rows.filter((p) => !vues.has(p.id)),
    visages: rejets.filter((j) => j.anomalie.includes("Visage")).length,
    plaques: rejets.filter((j) => j.anomalie.includes("Plaque")).length
  };
});

exports.traiterPhoto = gerer(async (req) => {
  const idPhoto = idValide(req.params.id);
  const { decision } = req.body;
  if (!["AUCUNE", "REJETER", "NOUVELLE"].includes(decision)) {
    throw new ErreurMetier(400, "Décision inconnue.");
  }
  const anomalie = decision === "AUCUNE" ? null : texteRequis(req.body.anomalie, "Anomalie");

  const fichier = await transaction(async (db) => {
    const { rows } = await db.query(
      `SELECT p.chemin_fichier, s.id_signalement AS id, s.titre, s.id_utilisateur
         FROM photo p JOIN signalement s ON s.id_signalement = p.id_signalement
        WHERE p.id_photo = $1 FOR UPDATE OF p`,
      [idPhoto]
    );
    const photo = rows[0];
    if (!photo) throw new ErreurMetier(404, "Photo introuvable.");

    if (anomalie) {
      await db.query(
        `INSERT INTO moderation (decision, motif, id_signalement, id_moderateur)
         VALUES ('PHOTO_A_VERIFIER', $1, $2, $3)`,
        [anomalie, photo.id, req.utilisateur.id_utilisateur]
      );
      await notifier(db, photo.id_utilisateur, "Photo retirée",
        `La photo de « ${photo.titre} » a été retirée (${anomalie}).` +
          (decision === "NOUVELLE" ? " Merci d'en envoyer une nouvelle avec un nouveau signalement." : ""),
        photo.id);
      await db.query("UPDATE moderation SET id_photo = NULL WHERE id_photo = $1", [idPhoto]);
      await db.query("DELETE FROM photo WHERE id_photo = $1", [idPhoto]);
    }
    await journaliser(db, req.utilisateur.id_utilisateur, {
      action: anomalie ? "Photo rejetée" : "Photo approuvée",
      type: "photo", ref: idPhoto, anomalie, motif: anomalie, cible: photo.titre
    }, photo.id);
    return anomalie ? photo.chemin_fichier : null;
  });

  // Le fichier est supprimé seulement après la validation de la transaction
  if (fichier) {
    const chemin = path.join(__dirname, "../../uploads/signalements", path.basename(fichier));
    await fs.promises.rm(chemin, { force: true });
  }
});

exports.decider = decider;
exports.trouver = trouver;
exports.sansId = sansId;

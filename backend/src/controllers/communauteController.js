// Historique et notifications (MOD-12 et 13)
const pool = require("../config/db");
const { gerer, transaction, lireJournal, idValide } = require("../services/moderationService");

exports.historique = gerer(() => lireJournal());

// Met les alertes « nouveau signalement » à jour avant de les afficher
async function synchroniser(idModerateur) {
  await transaction(async (db) => {
    // Verrou : la cloche et la page peuvent appeler en même temps (évite les doublons)
    await db.query("SELECT pg_advisory_xact_lock(42, $1::int)", [idModerateur]);

    // Nouveaux signalements en attente
    await db.query(
      `INSERT INTO notification
         (message, type_notification, id_utilisateur, id_signalement, date_envoi)
       SELECT 'Nouveau signalement à valider : ' || s.titre,
              'MOD_SIGNALEMENT', $1::int, s.id_signalement, s.date_creation
         FROM signalement s
        WHERE s.statut = 'SIGNALE' AND NOT EXISTS (
          SELECT 1 FROM notification n WHERE n.id_utilisateur = $1::int
             AND n.id_signalement = s.id_signalement AND n.type_notification = 'MOD_SIGNALEMENT')`,
      [idModerateur]
    );

    // Signalement déjà traité : son alerte passe en « lue »
    await db.query(
      `UPDATE notification n SET lu = TRUE FROM signalement s
        WHERE n.id_signalement = s.id_signalement AND n.id_utilisateur = $1
          AND n.type_notification = 'MOD_SIGNALEMENT' AND n.lu = FALSE AND s.statut <> 'SIGNALE'`,
      [idModerateur]
    );

    // Nettoie les doublons déjà créés
    await db.query(
      `DELETE FROM notification a USING notification b
        WHERE a.id_utilisateur = $1 AND b.id_utilisateur = $1
          AND a.type_notification = 'MOD_SIGNALEMENT' AND b.type_notification = 'MOD_SIGNALEMENT'
          AND a.id_signalement = b.id_signalement AND a.id_notification > b.id_notification`,
      [idModerateur]
    );
  });
}

exports.notifications = gerer(async (req) => {
  const id = req.utilisateur.id_utilisateur;
  await synchroniser(id);
  const { rows } = await pool.query(
    `SELECT id_notification AS id, message, type_notification AS type, date_envoi AS date,
            lu, id_signalement AS "idSignalement"
       FROM notification
      WHERE id_utilisateur = $1 AND type_notification IN ('MOD_SIGNALEMENT', 'DENONCIATION')
      ORDER BY date_envoi DESC LIMIT 100`,
    [id]
  );
  return rows.map((n) => {
    if (n.type !== "DENONCIATION") return n;
    const d = JSON.parse(n.message);
    return { ...n, message: `Un ${d.type} a été dénoncé par un citoyen (${d.motif})` };
  });
});

exports.marquerLue = gerer(async (req) => {
  await pool.query(
    "UPDATE notification SET lu = TRUE WHERE id_notification = $1 AND id_utilisateur = $2",
    [idValide(req.params.id), req.utilisateur.id_utilisateur]
  );
});

exports.toutLire = gerer(async (req) => {
  await pool.query("UPDATE notification SET lu = TRUE WHERE id_utilisateur = $1", [
    req.utilisateur.id_utilisateur
  ]);
});

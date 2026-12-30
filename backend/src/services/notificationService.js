
// Créer une notification pour le citoyen propriétaire du signalement
async function creerNotification(
  client,
  idSignalement,
  typeNotification,
  message
) {
  if (!client || !idSignalement || !typeNotification || !message) {
    throw new Error("Paramètres de notification manquants.");
  }

  const resultat = await client.query(
    `INSERT INTO notification (
       message,
       type_notification,
       id_utilisateur,
       id_signalement
     )
     SELECT
       $1,
       $2,
       s.id_utilisateur,
       s.id_signalement
     FROM signalement s
     WHERE s.id_signalement = $3
     RETURNING id_notification`,
    [message, typeNotification, idSignalement]
  );

  if (resultat.rows.length === 0) {
    throw new Error("Signalement introuvable : notification non créée.");
  }

  return resultat.rows[0];
}

// Créer une notification pour un utilisateur précis (agent technique, etc.)
async function creerNotificationPourUtilisateur(
  client,
  idUtilisateur,
  idSignalement,
  typeNotification,
  message
) {
  if (!client || !idUtilisateur || !idSignalement || !typeNotification || !message) {
    throw new Error("Paramètres de notification manquants.");
  }

  const resultat = await client.query(
    `INSERT INTO notification (
       message,
       type_notification,
       id_utilisateur,
       id_signalement
     )
     VALUES ($1, $2, $3, $4)
     RETURNING id_notification`,
    [message, typeNotification, idUtilisateur, idSignalement]
  );

  return resultat.rows[0];
}

module.exports = {
  creerNotification,
  creerNotificationPourUtilisateur
};

// Créer une notification pour le citoyen propriétaire du signalement
async function creerNotification(
  client,
  idSignalement,
  typeNotification,
  message
) {
  if (!client || !idSignalement || !typeNotification || !message) {
    throw new Error("Paramètres de notification manquants.");
  }

  const resultat = await client.query(
    `INSERT INTO notification (
       message,
       type_notification,
       id_utilisateur,
       id_signalement
     )
     SELECT
       $1,
       $2,
       s.id_utilisateur,
       s.id_signalement
     FROM signalement s
     WHERE s.id_signalement = $3
     RETURNING id_notification`,
    [message, typeNotification, idSignalement]
  );

  if (resultat.rows.length === 0) {
    throw new Error("Signalement introuvable : notification non créée.");
  }

  return resultat.rows[0];
}

// Créer une notification pour un utilisateur précis (agent technique, etc.)
async function creerNotificationPourUtilisateur(
  client,
  idUtilisateur,
  idSignalement,
  typeNotification,
  message
) {
  if (!client || !idUtilisateur || !idSignalement || !typeNotification || !message) {
    throw new Error("Paramètres de notification manquants.");
  }

  const resultat = await client.query(
    `INSERT INTO notification (
       message,
       type_notification,
       id_utilisateur,
       id_signalement
     )
     VALUES ($1, $2, $3, $4)
     RETURNING id_notification`,
    [message, typeNotification, idUtilisateur, idSignalement]
  );

  return resultat.rows[0];
}

module.exports = {
  creerNotification,
  creerNotificationPourUtilisateur
};

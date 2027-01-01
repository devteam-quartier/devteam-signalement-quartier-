
const pool = require("../config/db");

// Récupérer toutes les notifications de l'utilisateur connecté
async function getNotifications(req, res) {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;

    const resultat = await pool.query(
      `SELECT
          n.id_notification,
          n.message,
          n.type_notification,
          n.date_envoi,
          n.lu,
          n.id_signalement,
          s.titre AS titre_signalement
       FROM notification n
       LEFT JOIN signalement s
          ON n.id_signalement = s.id_signalement
       WHERE n.id_utilisateur = $1
       ORDER BY n.date_envoi DESC`,
      [idUtilisateur]
    );

    return res.status(200).json({
      notifications: resultat.rows
    });

  } catch (error) {
    console.error("Erreur récupération notifications :", error.message);

    return res.status(500).json({
      message: "Erreur lors de la récupération des notifications"
    });
  }
}

// Marquer une notification comme lue
async function markAsRead(req, res) {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;
    const { id } = req.params;

    const resultat = await pool.query(
      `UPDATE notification
       SET lu = TRUE
       WHERE id_notification = $1
         AND id_utilisateur = $2
       RETURNING id_notification, lu`,
      [id, idUtilisateur]
    );

    if (resultat.rows.length === 0) {
      return res.status(404).json({
        message: "Notification introuvable"
      });
    }

    return res.status(200).json({
      message: "Notification marquée comme lue",
      notification: resultat.rows[0]
    });

  } catch (error) {
    console.error("Erreur lecture notification :", error.message);

    return res.status(500).json({
      message: "Erreur lors du marquage de la notification"
    });
  }
}

// Marquer toutes les notifications comme lues
async function markAllAsRead(req, res) {
  try {
    const idUtilisateur = req.utilisateur.id_utilisateur;

    await pool.query(
      `UPDATE notification
       SET lu = TRUE
       WHERE id_utilisateur = $1
         AND lu = FALSE`,
      [idUtilisateur]
    );

    return res.status(200).json({
      message: "Toutes les notifications ont été marquées comme lues"
    });

  } catch (error) {
    console.error("Erreur lecture notifications :", error.message);

    return res.status(500).json({
      message: "Erreur lors du marquage des notifications"
    });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};

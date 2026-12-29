
const pool = require("../config/db");

// Récupérer tous les utilisateurs
const getUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id_utilisateur,
        u.nom,
        u.prenom,
        u.email,
        u.telephone,
        u.photo_profil,
        u.date_creation,
        u.statut_compte,
        r.nom_role
      FROM utilisateur u
      LEFT JOIN role r ON u.id_role = r.id_role
      ORDER BY u.date_creation DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Erreur récupération utilisateurs :", error.message);
    res.status(500).json({
      message: "Impossible de récupérer les utilisateurs."
    });
  }
};

// Modifier le rôle d'un utilisateur
const updateUserRole = async (req, res) => {
  const id = Number(req.params.id);
  const idConnecte = Number(req.utilisateur.id_utilisateur);
  const { nom_role } = req.body;

  const rolesAutorises = [
    "CITOYEN",
    "MODERATEUR",
    "AGENT_TECHNIQUE",
    "RESPONSABLE"
  ];

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Identifiant utilisateur invalide."
    });
  }

  if (id === idConnecte) {
    return res.status(403).json({
      message: "Tu ne peux pas modifier ton propre rôle."
    });
  }

  if (!rolesAutorises.includes(nom_role)) {
    return res.status(400).json({
      message: "Rôle invalide."
    });
  }

  let client;

  try {
    client = await pool.connect();
    await client.query("BEGIN");

    // Éviter les modifications concurrentes des rôles administrateur
    await client.query("SELECT pg_advisory_xact_lock(85421)");

    const target = await client.query(
      `SELECT u.id_utilisateur, u.statut_compte, r.nom_role
       FROM utilisateur u
       JOIN role r ON r.id_role = u.id_role
       WHERE u.id_utilisateur = $1
       FOR UPDATE OF u`,
      [id]
    );

    if (target.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    // Vérifier qu'on ne rétrograde pas le dernier administrateur actif
    if (
      target.rows[0].nom_role === "ADMINISTRATEUR" &&
      target.rows[0].statut_compte === "ACTIF"
    ) {
      const admins = await client.query(
        `SELECT COUNT(*) AS total
         FROM utilisateur u
         JOIN role r ON r.id_role = u.id_role
         WHERE r.nom_role = 'ADMINISTRATEUR'
           AND u.statut_compte = 'ACTIF'`
      );

      if (Number(admins.rows[0].total) <= 1) {
        await client.query("ROLLBACK");
        return res.status(409).json({
          message: "Impossible de rétrograder le dernier administrateur actif."
        });
      }
    }

    const roleResult = await client.query(
      "SELECT id_role FROM role WHERE nom_role = $1",
      [nom_role]
    );

    if (roleResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Ce rôle n'existe pas."
      });
    }

    await client.query(
      `UPDATE utilisateur
       SET id_role = $1
       WHERE id_utilisateur = $2`,
      [roleResult.rows[0].id_role, id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Rôle modifié avec succès."
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Erreur modification rôle :", error.message);

    res.status(500).json({
      message: "Impossible de modifier le rôle."
    });

  } finally {
    if (client) client.release();
  }
};

// Désactiver un utilisateur
const deactivateUser = async (req, res) => {
  const id = Number(req.params.id);
  const idConnecte = Number(req.utilisateur.id_utilisateur);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Identifiant invalide."
    });
  }

  if (id === idConnecte) {
    return res.status(403).json({
      message: "Tu ne peux pas désactiver ton propre compte."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const target = await client.query(
      `SELECT u.id_utilisateur, u.statut_compte, r.nom_role
       FROM utilisateur u
       JOIN role r ON r.id_role = u.id_role
       WHERE u.id_utilisateur = $1
       FOR UPDATE OF u`,
      [id]
    );

    if (target.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    if (
      target.rows[0].nom_role === "ADMINISTRATEUR" &&
      target.rows[0].statut_compte === "ACTIF"
    ) {
      const admins = await client.query(
        `SELECT COUNT(*) AS total
         FROM utilisateur u
         JOIN role r ON r.id_role = u.id_role
         WHERE r.nom_role = 'ADMINISTRATEUR'
           AND u.statut_compte = 'ACTIF'`
      );

      if (Number(admins.rows[0].total) <= 1) {
        await client.query("ROLLBACK");
        return res.status(409).json({
          message: "Impossible de désactiver le dernier administrateur actif."
        });
      }
    }

    await client.query(
      `UPDATE utilisateur
       SET statut_compte = 'DESACTIVE'
       WHERE id_utilisateur = $1`,
      [id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Compte désactivé. Les données sont conservées."
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erreur désactivation :", error.message);
    res.status(500).json({
      message: "Impossible de désactiver le compte."
    });
  } finally {
    client.release();
  }
};

// Supprimer définitivement un utilisateur sans données liées
const deleteUser = async (req, res) => {
  const id = Number(req.params.id);
  const idConnecte = Number(req.utilisateur.id_utilisateur);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Identifiant invalide."
    });
  }

  if (id === idConnecte) {
    return res.status(403).json({
      message: "Tu ne peux pas supprimer ton propre compte."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const target = await client.query(
      `SELECT u.id_utilisateur, u.statut_compte, r.nom_role
       FROM utilisateur u
       JOIN role r ON r.id_role = u.id_role
       WHERE u.id_utilisateur = $1
       FOR UPDATE OF u`,
      [id]
    );

    if (target.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Utilisateur introuvable."
      });
    }

    if (target.rows[0].nom_role === "ADMINISTRATEUR") {
      const admins = await client.query(
        `SELECT COUNT(*) AS total
         FROM utilisateur u
         JOIN role r ON r.id_role = u.id_role
         WHERE r.nom_role = 'ADMINISTRATEUR'
           AND u.statut_compte = 'ACTIF'`
      );

      if (
        target.rows[0].statut_compte === "ACTIF" &&
        Number(admins.rows[0].total) <= 1
      ) {
        await client.query("ROLLBACK");
        return res.status(409).json({
          message: "Impossible de supprimer le dernier administrateur actif."
        });
      }
    }

    await client.query(
      "DELETE FROM utilisateur WHERE id_utilisateur = $1",
      [id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Utilisateur supprimé définitivement."
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cet utilisateur possède des données liées. Désactive son compte pour conserver son historique."
      });
    }

    console.error("Erreur suppression :", error.message);
    res.status(500).json({
      message: "Impossible de supprimer l'utilisateur."
    });
  } finally {
    client.release();
  }
};

// Réactiver un utilisateur
const activateUser = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Identifiant invalide." });
  }

  try {
    const result = await pool.query(
      "UPDATE utilisateur SET statut_compte = 'ACTIF' WHERE id_utilisateur = $1 RETURNING id_utilisateur",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    res.json({ message: "Compte réactivé avec succès." });
  } catch (error) {
    console.error("Erreur réactivation utilisateur :", error.message);
    res.status(500).json({ message: "Impossible de réactiver ce compte." });
  }
};

module.exports = {
  activateUser,
  getUsers,
  updateUserRole,
  deactivateUser,
  deleteUser
};

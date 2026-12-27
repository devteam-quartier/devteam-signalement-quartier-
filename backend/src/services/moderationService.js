/*
 * Outils communs de la modération.
 * La base n'est pas modifiée : le journal, les dénonciations et les sanctions
 * s'appuient sur la table `notification` (colonne type_notification).
 */
const pool = require("../config/db");

class ErreurMetier extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

// Enveloppe un contrôleur et centralise la gestion des erreurs
const gerer = (fn) => async (req, res) => {
  try {
    const resultat = await fn(req);
    res.json(resultat ?? { ok: true });
  } catch (error) {
    if (!error.statut) console.error("Erreur modération :", error);
    res.status(error.statut || 500).json({
      message: error.statut ? error.message : "Une erreur est survenue."
    });
  }
};

async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const resultat = await fn(client);
    await client.query("COMMIT");
    return resultat;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

const notifier = (db, idUtilisateur, type, message, idSignalement = null) =>
  db.query(
    `INSERT INTO notification (message, type_notification, id_utilisateur, id_signalement)
     VALUES ($1, $2, $3, $4)`,
    [message, type, idUtilisateur, idSignalement]
  );

// Journal en ajout seul : aucune route ne permet de le modifier
const journaliser = (db, idModerateur, entree, idSignalement = null) =>
  db.query(
    `INSERT INTO notification (message, type_notification, lu, id_utilisateur, id_signalement)
     VALUES ($1, 'JOURNAL', TRUE, $2, $3)`,
    [JSON.stringify(entree), idModerateur, idSignalement]
  );

async function lireJournal(db = pool) {
  const { rows } = await db.query(
    `SELECT n.id_notification AS id, n.message, n.date_envoi AS date, n.id_signalement,
            s.titre, u.prenom || ' ' || u.nom AS moderateur
       FROM notification n
       JOIN utilisateur u ON u.id_utilisateur = n.id_utilisateur
       LEFT JOIN signalement s ON s.id_signalement = n.id_signalement
      WHERE n.type_notification = 'JOURNAL'
      ORDER BY n.date_envoi DESC, n.id_notification DESC`
  );
  return rows.map(({ message, ...r }) => ({ ...r, ...JSON.parse(message) }));
}

const idValide = (valeur) => {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) throw new ErreurMetier(400, "Identifiant invalide.");
  return id;
};

const texteRequis = (valeur, libelle) => {
  const texte = typeof valeur === "string" ? valeur.trim() : "";
  if (!texte || texte.length > 1000) {
    throw new ErreurMetier(400, `${libelle} : entre 1 et 1000 caractères.`);
  }
  return texte;
};

module.exports = {
  ErreurMetier, gerer, transaction, notifier, journaliser, lireJournal, idValide, texteRequis
};

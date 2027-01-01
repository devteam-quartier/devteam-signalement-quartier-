const pool = require("../config/db");

const echec = (res, e) => {
  if (e.code === "23505") return res.status(409).json({ message: "Un service porte déjà ce nom." });
  if (e.code === "23503") return res.status(409).json({ message: "Ce service a des affectations : désactivez-le au lieu de le supprimer." });
  if (e.code === "22001") return res.status(400).json({ message: "Un champ est trop long." });
  console.error("Erreur services :", e.message);
  res.status(500).json({ message: "Erreur lors du traitement du service." });
};

const repondre = async (res, sql, params, code = 200) => {
  try {
    const { rows } = await pool.query(sql, params);
    if (!rows.length) return res.status(404).json({ message: "Service introuvable." });
    res.status(code).json(rows[0]);
  } catch (e) {
    echec(res, e);
  }
};

const valeurs = (b) => [b.nom_service?.trim(), b.description || null, b.telephone || null, b.email || null, b.actif !== false];

exports.lister = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT s.*, u.nom AS agent_nom, u.prenom AS agent_prenom, u.email AS agent_email
      FROM service_technique s
      LEFT JOIN utilisateur u
        ON u.id_utilisateur = s.id_agent AND u.statut_compte = 'ACTIF'
        AND u.id_role = (SELECT id_role FROM role WHERE nom_role = 'AGENT_TECHNIQUE')
      ORDER BY s.nom_service
    `);
    res.json(rows);
  } catch (e) {
    echec(res, e);
  }
};

exports.ajouter = (req, res) => {
  if (!req.body.nom_service?.trim()) return res.status(400).json({ message: "Le nom est obligatoire." });
  repondre(res, "INSERT INTO service_technique (nom_service, description, telephone, email, actif) VALUES ($1,$2,$3,$4,$5) RETURNING *", valeurs(req.body), 201);
};

exports.modifier = (req, res) => {
  if (!req.body.nom_service?.trim()) return res.status(400).json({ message: "Le nom est obligatoire." });
  repondre(res, "UPDATE service_technique SET nom_service=$1, description=$2, telephone=$3, email=$4, actif=$5 WHERE id_service=$6 RETURNING *", [...valeurs(req.body), Number(req.params.id) || 0]);
};

exports.supprimer = (req, res) =>
  repondre(res, "DELETE FROM service_technique WHERE id_service=$1 RETURNING *", [Number(req.params.id) || 0]);

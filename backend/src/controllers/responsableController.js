const pool = require("../config/db");

const {
  creerNotificationPourUtilisateur
} = require("../services/notificationService");

const STATUTS_VISIBLES = ["VALIDE", "PRIS_EN_CHARGE", "EN_COURS", "RESOLU"];
const PRIORITES = ["BASSE", "MOYENNE", "HAUTE", "URGENTE"];

function envoyerErreur(res, error, message = "Une erreur est survenue.") {
  console.error("[RESPONSABLE]", error.message);
  return res.status(500).json({ message });
}

// Le Responsable ne voit jamais les signalements non validés par la modération.

async function listerSignalements(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT
         s.id_signalement,
         s.titre,
         s.description,
         s.date_creation,
         s.statut,
         s.identite_publique,
         s.id_categorie,
         c.nom_categorie,
         l.adresse,
         l.latitude,
         l.longitude,
         q.nom_quartier,
         a.id_affectation,
         a.priorite,
         a.delai_cible,
         a.date_affectation,
         a.date_fin,
         st.id_service,
         st.nom_service,
         ag.id_utilisateur AS id_agent,
         ag.nom AS agent_nom,
         ag.prenom AS agent_prenom,
         photo.chemin_fichier AS photo_url
       FROM public.signalement s
       INNER JOIN public.moderation m
         ON m.id_signalement = s.id_signalement
        AND m.decision = 'VALIDE'
       LEFT JOIN public.categorie c
         ON c.id_categorie = s.id_categorie
       LEFT JOIN public.localisation l
         ON l.id_signalement = s.id_signalement
       LEFT JOIN public.quartier q
         ON q.id_quartier = l.id_quartier

       LEFT JOIN LATERAL (
         SELECT p.chemin_fichier
         FROM public.photo p
         WHERE p.id_signalement = s.id_signalement
           AND p.type_photo = 'INITIALE'
         ORDER BY p.date_ajout ASC, p.id_photo ASC
         LIMIT 1
       ) photo ON TRUE

       LEFT JOIN LATERAL (
         SELECT af.*
         FROM public.affectation af
         WHERE af.id_signalement = s.id_signalement
         ORDER BY af.date_affectation DESC, af.id_affectation DESC
         LIMIT 1
       ) a ON TRUE

       LEFT JOIN public.service_technique st
         ON st.id_service = a.id_service
       LEFT JOIN public.utilisateur ag
         ON ag.id_utilisateur = a.id_agent

       WHERE s.statut = ANY($1::text[])
       ORDER BY s.date_creation DESC`,
      [STATUTS_VISIBLES]
    );

    return res.json({ signalements: rows });
  } catch (error) {
    return envoyerErreur(
      res,
      error,
      "Impossible de récupérer les signalements."
    );
  }
}


async function listerServices(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT
         st.id_service,
         st.nom_service,
         st.description,
         st.telephone,
         st.email,
         st.actif,
         st.id_agent,
         u.nom AS agent_nom,
         u.prenom AS agent_prenom,
         u.email AS agent_email,
         u.telephone AS agent_telephone,
         CASE
           WHEN u.id_utilisateur IS NULL THEN FALSE
           WHEN u.statut_compte <> 'ACTIF' THEN FALSE
           WHEN r.nom_role <> 'AGENT_TECHNIQUE' THEN FALSE
           ELSE TRUE
         END AS agent_disponible
       FROM public.service_technique st
       LEFT JOIN public.utilisateur u ON u.id_utilisateur = st.id_agent
       LEFT JOIN public.role r ON r.id_role = u.id_role
       WHERE st.actif = TRUE
       ORDER BY st.nom_service ASC`
    );
    return res.json({ services: rows });
  } catch (error) {
    return envoyerErreur(res, error, "Impossible de récupérer les services techniques.");
  }
}

async function affecterSignalement(req, res) {
  const idSignalement = Number(req.params.id);
  const idService = Number(req.body.id_service);
  const priorite = String(req.body.priorite || "MOYENNE").toUpperCase();
  const delaiCible = req.body.delai_cible || null;

  if (!Number.isInteger(idSignalement) || idSignalement <= 0 ||
      !Number.isInteger(idService) || idService <= 0) {
    return res.status(400).json({ message: "Identifiant du signalement ou du service invalide." });
  }
  if (!PRIORITES.includes(priorite)) {
    return res.status(400).json({ message: "Priorité invalide." });
  }
  if (delaiCible && Number.isNaN(Date.parse(delaiCible))) {
    return res.status(400).json({ message: "La date limite est invalide." });
  }

  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");

    const signalementResult = await client.query(
      `SELECT s.id_signalement, s.statut
       FROM public.signalement s
       WHERE s.id_signalement = $1
         AND s.statut IN ('VALIDE', 'PRIS_EN_CHARGE')
         AND EXISTS (
           SELECT 1 FROM public.moderation m
           WHERE m.id_signalement = s.id_signalement
             AND m.decision = 'VALIDE'
         )
       FOR UPDATE`,
      [idSignalement]
    );
    if (signalementResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Signalement introuvable ou non validé par le modérateur." });
    }

    const serviceResult = await client.query(
      `SELECT st.id_service, st.nom_service, st.id_agent,
              u.nom AS agent_nom, u.prenom AS agent_prenom
       FROM public.service_technique st
       LEFT JOIN public.utilisateur u ON u.id_utilisateur = st.id_agent
       LEFT JOIN public.role r ON r.id_role = u.id_role
       WHERE st.id_service = $1
         AND st.actif = TRUE
         AND u.id_utilisateur IS NOT NULL
         AND u.statut_compte = 'ACTIF'
         AND r.nom_role = 'AGENT_TECHNIQUE'
       FOR UPDATE OF st`,
      [idService]
    );
    if (serviceResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Aucun agent technique actif n'est encore associé à ce service. L'affectation est impossible pour le moment."
      });
    }

    const ancienStatut = signalementResult.rows[0].statut;
    const agent = serviceResult.rows[0];
    const affectationResult = await client.query(
      `INSERT INTO public.affectation
         (date_affectation, priorite, delai_cible, id_signalement, id_service, id_responsable, id_agent)
       VALUES (NOW(), $1, $2, $3, $4, $5, $6)
       RETURNING id_affectation, date_affectation, priorite, delai_cible,
                 id_signalement, id_service, id_responsable, id_agent`,
      [priorite, delaiCible, idSignalement, idService, req.utilisateur.id_utilisateur, agent.id_agent]
    );

    if (ancienStatut !== "PRIS_EN_CHARGE") {
      await client.query(
        `UPDATE public.signalement SET statut = 'PRIS_EN_CHARGE' WHERE id_signalement = $1`,
        [idSignalement]
      );
      await client.query(
        `INSERT INTO public.historique_statut
           (ancien_statut, nouveau_statut, date_changement, motif, id_signalement, id_utilisateur)
         VALUES ($1, 'PRIS_EN_CHARGE', NOW(), $2, $3, $4)`,
        [ancienStatut, "Signalement affecté au " + agent.nom_service, idSignalement, req.utilisateur.id_utilisateur]
      );
    }

        // Notifier l'agent technique de la nouvelle affectation
    await creerNotificationPourUtilisateur(
      client,
      agent.id_agent,
      idSignalement,
      "AFFECTATION_AGENT",
      `Un nouveau signalement vous a été affecté : ${agent.nom_service}.`
    );

    await client.query("COMMIT");
    return res.status(201).json({
      message: "Signalement affecté avec succès.",
      affectation: affectationResult.rows[0],
      service: { id_service: agent.id_service, nom_service: agent.nom_service },
      agent: { id_utilisateur: agent.id_agent, nom: agent.agent_nom, prenom: agent.agent_prenom }
    });
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch(() => {});
    return envoyerErreur(res, error, "Impossible d'affecter le signalement.");
  } finally {
    if (client) client.release();
  }
}

async function statistiques(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE s.statut = 'VALIDE')::int AS a_affecter,
         COUNT(*) FILTER (WHERE s.statut = 'PRIS_EN_CHARGE')::int AS pris_en_charge,
         COUNT(*) FILTER (WHERE s.statut = 'EN_COURS')::int AS en_cours,
         COUNT(*) FILTER (WHERE s.statut = 'RESOLU')::int AS resolus,
         COUNT(*) FILTER (WHERE s.statut IN ('PRIS_EN_CHARGE', 'EN_COURS')
                           AND a.delai_cible IS NOT NULL AND a.delai_cible < NOW())::int AS en_retard,
         COUNT(*)::int AS total
       FROM public.signalement s
       INNER JOIN public.moderation m
         ON m.id_signalement = s.id_signalement AND m.decision = 'VALIDE'
       LEFT JOIN LATERAL (
         SELECT af.delai_cible FROM public.affectation af
         WHERE af.id_signalement = s.id_signalement
         ORDER BY af.date_affectation DESC, af.id_affectation DESC LIMIT 1
       ) a ON TRUE
       WHERE s.statut = ANY($1::text[])`,
      [STATUTS_VISIBLES]
    );
    return res.json({ statistiques: rows[0] });
  } catch (error) {
    return envoyerErreur(res, error, "Impossible de calculer les statistiques.");
  }
}

async function suivi(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT s.id_signalement, s.titre, s.statut, s.date_creation,
              a.priorite, a.delai_cible, a.date_affectation, a.date_fin,
              st.nom_service, u.nom AS agent_nom, u.prenom AS agent_prenom,
              (a.delai_cible IS NOT NULL AND a.delai_cible < NOW()
               AND s.statut IN ('PRIS_EN_CHARGE', 'EN_COURS')) AS en_retard
       FROM public.signalement s
       INNER JOIN public.moderation m
         ON m.id_signalement = s.id_signalement AND m.decision = 'VALIDE'
       LEFT JOIN LATERAL (
         SELECT af.* FROM public.affectation af
         WHERE af.id_signalement = s.id_signalement
         ORDER BY af.date_affectation DESC, af.id_affectation DESC LIMIT 1
       ) a ON TRUE
       LEFT JOIN public.service_technique st ON st.id_service = a.id_service
       LEFT JOIN public.utilisateur u ON u.id_utilisateur = a.id_agent
       WHERE s.statut = ANY($1::text[])
       ORDER BY CASE WHEN s.statut = 'RESOLU' THEN 1 ELSE 0 END,
                a.delai_cible NULLS LAST, s.date_creation DESC`,
      [STATUTS_VISIBLES]
    );
    return res.json({ suivi: rows });
  } catch (error) {
    return envoyerErreur(res, error, "Impossible de récupérer le suivi des signalements.");
  }
}

// Crée les notifications manquantes du responsable à partir de l'historique des statuts :
// validation par le modérateur, puis changements faits par d'autres utilisateurs.
const SQL_SYNCHRONISER = `
  INSERT INTO public.notification (message, type_notification, id_utilisateur, id_signalement, date_envoi)
  SELECT CASE h.nouveau_statut
           WHEN 'VALIDE' THEN 'Nouveau signalement validé à affecter : « ' || s.titre || ' »'
           WHEN 'PRIS_EN_CHARGE' THEN 'Signalement pris en charge : « ' || s.titre || ' »'
           WHEN 'EN_COURS' THEN 'Intervention en cours : « ' || s.titre || ' »'
           ELSE 'Signalement résolu : « ' || s.titre || ' »'
         END,
         'RESP_' || h.id_historique, $1::int, h.id_signalement, h.date_changement
  FROM public.historique_statut h
  JOIN public.signalement s ON s.id_signalement = h.id_signalement
  WHERE h.id_utilisateur <> $1::int
    AND h.nouveau_statut IN ('VALIDE', 'PRIS_EN_CHARGE', 'EN_COURS', 'RESOLU')
    AND h.date_changement > TIMESTAMP '2027-01-01 13:08:43'
    AND NOT EXISTS (
      SELECT 1 FROM public.notification n
      WHERE n.id_utilisateur = $1::int AND n.type_notification = 'RESP_' || h.id_historique
    )`;

async function synchroniserNotifications(idResponsable) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Évite les doublons quand la cloche et la page appellent en même temps
    await client.query("SELECT pg_advisory_xact_lock($1::int)", [idResponsable]);
    await client.query(SQL_SYNCHRONISER, [idResponsable]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function listerNotifications(req, res) {
  try {
    await synchroniserNotifications(req.utilisateur.id_utilisateur);
    const { rows } = await pool.query(
      `SELECT id_notification, message, type_notification, date_envoi, lu, id_signalement
       FROM public.notification
       WHERE id_utilisateur = $1
       ORDER BY date_envoi DESC
       LIMIT 100`,
      [req.utilisateur.id_utilisateur]
    );
    return res.json({ notifications: rows });
  } catch (error) {
    return envoyerErreur(res, error, "Impossible de récupérer les notifications.");
  }
}

async function marquerNotificationsLues(req, res) {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Number.isInteger) : null;
    let result;
    if (ids && ids.length) {
      result = await pool.query(
        `UPDATE public.notification SET lu = TRUE
         WHERE id_utilisateur = $1 AND id_notification = ANY($2::int[])
         RETURNING id_notification`,
        [req.utilisateur.id_utilisateur, ids]
      );
    } else {
      result = await pool.query(
        `UPDATE public.notification SET lu = TRUE
         WHERE id_utilisateur = $1 AND lu = FALSE
         RETURNING id_notification`,
        [req.utilisateur.id_utilisateur]
      );
    }
    return res.json({ message: "Notifications mises à jour.", nombre: result.rowCount });
  } catch (error) {
    return envoyerErreur(res, error, "Impossible de mettre à jour les notifications.");
  }
}

module.exports = {
  listerSignalements,
  listerServices,
  affecterSignalement,
  statistiques,
  suivi,
  listerNotifications,
  marquerNotificationsLues
};

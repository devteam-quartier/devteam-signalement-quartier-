// Commentaires, contenus dénoncés et doublons (MOD-08 à 10)
const crypto = require("crypto");
const pool = require("../config/db");
const {
  ErreurMetier, gerer, transaction, journaliser, lireJournal, idValide, texteRequis
} = require("../services/moderationService");
const { motsDetectes, similarite, distanceMetres } = require("../utils/texte");
const { decider, trouver, sansId } = require("./moderationController");

// ---------- Dénonciations ----------
async function lireDenonciations() {
  const { rows } = await pool.query(
    `SELECT message, date_envoi AS date FROM notification
      WHERE type_notification = 'DENONCIATION' ORDER BY date_envoi DESC`
  );
  const uniques = new Map();
  rows.forEach((r) => {
    const d = JSON.parse(r.message);
    if (!uniques.has(d.ref)) uniques.set(d.ref, { ...d, date: r.date });
  });
  return [...uniques.values()];
}

// Appelée par un citoyen depuis la page d'un signalement
exports.denoncer = gerer(async (req) => {
  const { type } = req.body;
  if (!["commentaire", "signalement"].includes(type)) {
    throw new ErreurMetier(400, "Type de contenu inconnu.");
  }
  const idContenu = idValide(req.body.idContenu);
  const motif = texteRequis(req.body.motif, "Motif");
  const idDenonciateur = req.utilisateur.id_utilisateur;

  const contenu = await pool.query(
    type === "commentaire"
      ? `SELECT contenu AS texte, id_utilisateur, id_signalement FROM commentaire
          WHERE id_commentaire = $1 AND type_commentaire = 'PUBLIC'`
      : `SELECT titre || ' — ' || description AS texte, id_utilisateur, id_signalement
           FROM signalement WHERE id_signalement = $1`,
    [idContenu]
  );
  if (!contenu.rows[0]) throw new ErreurMetier(404, "Contenu introuvable.");

  const deja = (await lireDenonciations()).some(
    (d) => d.type === type && d.idContenu === idContenu && d.idDenonciateur === idDenonciateur
  );
  if (deja) throw new ErreurMetier(409, "Vous avez déjà dénoncé ce contenu.");

  const c = contenu.rows[0];
  const message = JSON.stringify({
    ref: crypto.randomUUID(), type, idContenu, motif, idDenonciateur,
    idAuteur: c.id_utilisateur, texte: c.texte, statut: "EN_ATTENTE"
  });
  const resultat = await pool.query(
    `INSERT INTO notification (message, type_notification, id_utilisateur, id_signalement)
     SELECT $1, 'DENONCIATION', u.id_utilisateur, $2
       FROM utilisateur u JOIN role r ON r.id_role = u.id_role
      WHERE r.nom_role = 'MODERATEUR' AND u.statut_compte = 'ACTIF'`,
    [message, c.id_signalement]
  );
  if (!resultat.rowCount) throw new ErreurMetier(503, "Aucun modérateur disponible.");
});

exports.denonciations = gerer(async () => {
  const liste = await lireDenonciations();
  const { rows } = await pool.query(
    "SELECT id_utilisateur AS id, prenom || ' ' || nom AS nom FROM utilisateur"
  );
  const noms = new Map(rows.map((u) => [u.id, u.nom]));
  return liste.map((d) => ({
    ...d, auteur: noms.get(d.idAuteur), denonciateur: noms.get(d.idDenonciateur)
  }));
});

async function cloreDenonciation(db, d, statut) {
  const { date: _date, ...donnees } = d;
  await db.query(
    `UPDATE notification SET message = $1, lu = TRUE
      WHERE type_notification = 'DENONCIATION' AND message LIKE $2`,
    [JSON.stringify({ ...donnees, statut }), `%"ref":"${d.ref}"%`]
  );
}

async function masquerCommentaire(db, id, idModerateur) {
  const { rows } = await db.query(
    `UPDATE commentaire SET type_commentaire = 'INTERNE'
      WHERE id_commentaire = $1 AND type_commentaire = 'PUBLIC'
      RETURNING contenu, id_signalement, id_utilisateur`,
    [id]
  );
  if (!rows[0]) throw new ErreurMetier(404, "Commentaire introuvable ou déjà masqué.");
  await journaliser(db, idModerateur, {
    action: "Commentaire masqué", type: "commentaire", ref: id, cible: rows[0].contenu
  }, rows[0].id_signalement);
  return rows[0];
}

exports.traiterDenonciation = gerer(async (req) => {
  const { action } = req.body;
  const statuts = { CONFIRMER: "ABUS_CONFIRME", CLASSER: "CLASSE", MASQUER: "MASQUE" };
  if (!statuts[action]) throw new ErreurMetier(400, "Action inconnue.");

  const d = (await lireDenonciations()).find((x) => x.ref === req.params.ref);
  if (!d) throw new ErreurMetier(404, "Dénonciation introuvable.");
  if (d.statut !== "EN_ATTENTE") throw new ErreurMetier(409, "Déjà traitée.");
  const idModerateur = req.utilisateur.id_utilisateur;

  await transaction(async (db) => {
    if (action === "MASQUER" && d.type === "commentaire") {
      await masquerCommentaire(db, d.idContenu, idModerateur);
    } else if (action === "MASQUER") {
      const s = await trouver(db, d.idContenu, true);
      if (s.statut !== "REJETE") {
        await decider(db, s, "REJETE", idModerateur, `Contenu dénoncé : ${d.motif}`);
      }
    }
    await cloreDenonciation(db, d, statuts[action]);
    await journaliser(db, idModerateur, {
      action: { CONFIRMER: "Abus confirmé", CLASSER: "Dénonciation classée", MASQUER: "Contenu masqué" }[action],
      type: "denonciation", cible: d.texte, motif: d.motif
    });
  });
});

// ---------- Commentaires ----------
exports.commentaires = gerer(async () => {
  const [liste, journal, denonciations] = await Promise.all([
    pool.query(
      `SELECT c.id_commentaire AS id, c.contenu, c.date_creation AS date,
              c.type_commentaire AS visibilite, s.titre,
              u.prenom || ' ' || u.nom AS auteur, u.photo_profil AS avatar
         FROM commentaire c
         JOIN utilisateur u ON u.id_utilisateur = c.id_utilisateur
         JOIN signalement s ON s.id_signalement = c.id_signalement
        ORDER BY c.date_creation DESC`
    ),
    lireJournal(),
    lireDenonciations()
  ]);
  const actions = journal.filter((j) => j.type === "commentaire");
  const derniere = (id) => actions.find((j) => j.ref === id)?.action;

  const visibles = liste.rows
    // Les notes internes des agents (jamais masquées par la modération) sont ignorées
    .filter((c) => c.visibilite === "PUBLIC" || derniere(c.id) === "Commentaire masqué")
    .map((c) => {
      const signales = denonciations.filter((d) => d.type === "commentaire" && d.idContenu === c.id);
      const suspect = motsDetectes(c.contenu).length > 0 && derniere(c.id) !== "Commentaire conservé";
      let statut = "PUBLIE";
      if (c.visibilite !== "PUBLIC") statut = "MASQUE";
      else if (suspect || signales.some((d) => d.statut === "EN_ATTENTE")) statut = "A_VERIFIER";
      return { ...c, statut, signalements: signales.length, motifs: signales.map((d) => d.motif) };
    });

  const supprimes = actions
    .filter((j) => j.action === "Commentaire supprimé")
    .map((j) => ({
      id: j.ref, contenu: j.cible, date: j.date, titre: j.titre, auteur: j.auteur,
      statut: "SUPPRIME", signalements: 0, motifs: []
    }));
  return [...visibles, ...supprimes];
});

exports.traiterCommentaire = gerer((req) => {
  const id = idValide(req.params.id);
  const { action } = req.body;
  const idModerateur = req.utilisateur.id_utilisateur;
  if (!["MASQUER", "SUPPRIMER", "IGNORER", "RESTAURER"].includes(action)) {
    throw new ErreurMetier(400, "Action inconnue.");
  }

  return transaction(async (db) => {
    if (action === "MASQUER") {
      await masquerCommentaire(db, id, idModerateur);
    } else {
      const { rows } = await db.query(
        `SELECT c.contenu, c.id_signalement, u.prenom || ' ' || u.nom AS auteur
           FROM commentaire c JOIN utilisateur u ON u.id_utilisateur = c.id_utilisateur
          WHERE c.id_commentaire = $1 FOR UPDATE OF c`,
        [id]
      );
      if (!rows[0]) throw new ErreurMetier(404, "Commentaire introuvable.");
      if (action === "SUPPRIMER") {
        await db.query("DELETE FROM commentaire WHERE id_commentaire = $1", [id]);
      }
      if (action === "RESTAURER") {
        await db.query("UPDATE commentaire SET type_commentaire = 'PUBLIC' WHERE id_commentaire = $1", [id]);
      }
      await journaliser(db, idModerateur, {
        action: { SUPPRIMER: "Commentaire supprimé", IGNORER: "Commentaire conservé", RESTAURER: "Commentaire restauré" }[action],
        type: "commentaire", ref: id, cible: rows[0].contenu, auteur: rows[0].auteur
      }, rows[0].id_signalement);
    }
    for (const d of await lireDenonciations()) {
      if (d.type === "commentaire" && d.idContenu === id && d.statut === "EN_ATTENTE") {
        await cloreDenonciation(db, d, action === "IGNORER" ? "CLASSE" : "MASQUE");
      }
    }
  });
});

// ---------- Doublons ----------
async function detecterDoublons() {
  const rayon = Number(process.env.RAYON_DOUBLONS) || 200;
  const { rows } = await pool.query(
    `SELECT s.id_signalement AS id, s.id_categorie AS cat, s.titre, s.description,
            l.latitude::float AS lat, l.longitude::float AS lon
       FROM signalement s JOIN localisation l ON l.id_signalement = s.id_signalement
      WHERE s.statut NOT IN ('REJETE', 'RESOLU')
      ORDER BY s.id_signalement`
  );
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i];
      const b = rows[j];
      if (a.cat !== b.cat) continue;
      const distance = distanceMetres(a.lat, a.lon, b.lat, b.lon);
      if (distance > rayon) continue;
      const texte = similarite(`${a.titre} ${a.description}`, `${b.titre} ${b.description}`);
      if (texte < 0.2 && distance > 30) continue;
      const score = Math.round(((1 - distance / rayon) * 0.6 + texte * 0.4) * 100);
      await pool.query(
        `INSERT INTO signalement_similaire (id_signalement_1, id_signalement_2, score_similarite)
         VALUES ($1, $2, $3) ON CONFLICT (id_signalement_1, id_signalement_2) DO NOTHING`,
        [a.id, b.id, score]
      );
    }
  }
}

exports.doublons = gerer(async () => {
  await detecterDoublons();
  const { rows } = await pool.query(
    `SELECT id_similarite AS id, id_signalement_1 AS a, id_signalement_2 AS b,
            score_similarite::float AS score, decision
       FROM signalement_similaire ORDER BY date_detection DESC`
  );
  return Promise.all(
    rows.map(async (p) => ({
      ...p, a: sansId(await trouver(pool, p.a)), b: sansId(await trouver(pool, p.b))
    }))
  );
});

exports.traiterDoublon = gerer((req) => {
  const id = idValide(req.params.id);
  const { action } = req.body;
  if (!["FUSIONNER", "SEPARER"].includes(action)) throw new ErreurMetier(400, "Action inconnue.");

  return transaction(async (db) => {
    const { rows } = await db.query(
      "SELECT * FROM signalement_similaire WHERE id_similarite = $1 FOR UPDATE", [id]
    );
    const paire = rows[0];
    if (!paire || paire.decision !== "EN_ATTENTE") {
      throw new ErreurMetier(409, "Ce doublon a déjà été traité.");
    }
    const idModerateur = req.utilisateur.id_utilisateur;
    await db.query("UPDATE signalement_similaire SET decision = $1 WHERE id_similarite = $2", [
      action === "FUSIONNER" ? "DOUBLON_CONFIRME" : "PROBLEMES_DISTINCTS", id
    ]);
    if (action === "SEPARER") {
      return journaliser(db, idModerateur, {
        action: "Signalements gardés séparés", type: "doublon",
        cible: `n°${paire.id_signalement_1} et n°${paire.id_signalement_2}`
      });
    }

    const ids = [paire.id_signalement_1, paire.id_signalement_2];
    const idPrincipal = Number(req.body.principal);
    if (!ids.includes(idPrincipal)) throw new ErreurMetier(400, "Choisissez le signalement principal.");
    const principal = await trouver(db, idPrincipal, true);
    const doublon = await trouver(db, ids.find((x) => x !== idPrincipal), true);
    if (principal.statut === "REJETE" || doublon.statut === "REJETE") {
      throw new ErreurMetier(409, "Un des deux signalements est déjà rejeté.");
    }

    // Les soutiens (et l'auteur du doublon) rejoignent le signalement principal
    await db.query(
      `INSERT INTO soutien (id_citoyen, id_signalement)
       SELECT id_citoyen, $1::int FROM soutien WHERE id_signalement = $2
       UNION SELECT $3::int, $1::int WHERE $3::int <> $4::int
       ON CONFLICT (id_citoyen, id_signalement) DO NOTHING`,
      [principal.id, doublon.id, doublon.idCitoyen, principal.idCitoyen]
    );
    await decider(db, doublon, "REJETE", idModerateur, `Doublon du signalement n°${principal.id}`,
      `« ${doublon.titre} » a été regroupé avec « ${principal.titre} ».`);
  });
});

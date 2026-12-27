import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";

const LIBELLES = {
  SIGNALE: "Signalé",
  VALIDE: "Validé",
  PRIS_EN_CHARGE: "Pris en charge",
  EN_COURS: "En cours",
  RESOLU: "Résolu"
};

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const liste = useSignalements();
  const [photoAbsente, setPhotoAbsente] = useState(null);

  if (!liste) return <p>Chargement...</p>;

  const x = liste.find((y) => y.id === Number(id));

  if (!x) return <p>Signalement introuvable.</p>;

  const historique = x.historique || [];

  const infos = [
    ["Catégorie", x.categorie],
    ["Quartier", x.quartier],
    ["Signalé le", x.date],
    ["Service", x.service],
    ["Agent", x.agent],
    ["Délai cible", x.delai]
  ].filter(([, v]) => v);

  const etapes = [
    "SIGNALE",
    "VALIDE",
    "PRIS_EN_CHARGE",
    "EN_COURS",
    "RESOLU"
  ];

  const actuelle = etapes.indexOf(x.statut);

  return (
    <div className="det">
      <button
        type="button"
        className="resp-lien"
        onClick={() => navigate(-1)}
      >
        ← Retour
      </button>

      <section className="det-carte">

        {/* Photo initiale du signalement */}
        <div className="det-photo">
          {x.photo && photoAbsente !== x.photo ? (
            <img
              src={x.photo}
              onError={() => setPhotoAbsente(x.photo)}
              alt={`Photo du signalement : ${x.titre}`}
              className="det-photo-image"
            />
          ) : (
            <span className="det-photo-vide">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10" r="1.5" />
                <path d="m21 15-5-5L5 19" />
              </svg>
              {x.photo ? "Photo introuvable sur ce serveur" : "Aucune photo disponible"}
            </span>
          )}
        </div>

        <span className={`sig-badge st-${x.statut}`}>
          {x.enRetard
            ? "En retard"
            : LIBELLES[x.statut] || x.statut}
        </span>

        <h2>{x.titre}</h2>

        <ul className="frise" aria-label="Progression du signalement">
          {etapes.map((e, i) => (
            <li
              key={e}
              className={i <= actuelle ? "fait" : ""}
              aria-current={i === actuelle ? "step" : undefined}
            >
              {LIBELLES[e]}
            </li>
          ))}
        </ul>

        <p>{x.description}</p>

        <dl>
          {infos.map(([nom, valeur]) => (
            <div key={nom}>
              <dt>{nom}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
        </dl>

        {["VALIDE", "PRIS_EN_CHARGE"].includes(x.statut) && (
          <Link
            className="resp-bouton det-action"
            to={`/responsable/demandes/${x.id}`}
          >
            {x.statut === "VALIDE"
              ? "Affecter ce signalement"
              : "Réaffecter"}
          </Link>
        )}
      </section>

      <section className="det-carte">
        <h2>Historique</h2>

        {historique.length ? (
          <ol>
            {historique.map((e, i) => (
              <li key={i}>
                <strong>
                  {LIBELLES[e.statut] || e.statut}
                </strong>
                <small>
                  {e.date}, {e.auteur}
                </small>
              </li>
            ))}
          </ol>
        ) : (
          <p className="resp-info">
            Aucun historique détaillé n'est renvoyé par l'API pour le moment.
          </p>
        )}
      </section>
    </div>
  );
}

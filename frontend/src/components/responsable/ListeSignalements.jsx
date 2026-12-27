import { Link } from "react-router-dom";

const ICONES = {
  Voirie: "M3 12h18M5 12l2-5h10l2 5M7 12v5m10-5v5M4 17h16",
  "Éclairage public": "M9 18h6m-5 3h4m-5-7a6 6 0 1 1 6 0c-.8.7-1 1.4-1 2h-4c0-.6-.2-1.3-1-2Z",
  Eau: "M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11Z",
  Déchets: "M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3",
  Signalisation: "M12 3 21 20H3L12 3Zm0 6v5m0 3h.01",
};
const IconeCategorie = ({ categorie }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONES[categorie] || "M12 21s7-5 7-11a7 7 0 1 0-14 0c0 6 7 11 7 11Zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"} />
  </svg>
);

const STATUTS = { VALIDE: "Validé", PRIS_EN_CHARGE: "Pris en charge", EN_COURS: "En cours", RESOLU: "Résolu" };

export default function ListeSignalements({ liste, vide }) {
  if (!liste.length) return <p className="resp-info">{vide}</p>;
  return (
    <ul className="sig-liste">
      {liste.map((x) => (
        <li key={x.id}>
          <Link to={`/responsable/signalements/${x.id}`}>
            <span className="resp-icone"><IconeCategorie categorie={x.categorie} /></span>
            <span className="sig-texte">
              <strong>{x.titre}</strong>
              <small>{x.categorie}, {x.quartier}, le {x.date}</small>
            </span>
            <span className={`sig-badge st-${x.statut}`}>{STATUTS[x.statut]}</span>
            <span aria-hidden="true">›</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

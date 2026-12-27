import { Link } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";

const LIBELLES = { PRIS_EN_CHARGE: "Pris en charge", EN_COURS: "En cours", RESOLU: "Résolu" };

export default function Suivi() {
  const liste = useSignalements();
  if (!liste) return <p>Chargement...</p>;
  const tableau = (lignes) => (
    <ul className="sig-liste">
      {lignes.map((x) => (
        <li key={x.id}>
          <Link to={`/responsable/signalements/${x.id}`}>
            <span className="sig-texte">
              <strong>{x.titre}</strong>
              <small>{x.service}, {x.agent}</small>
              <small>Priorité {x.priorite.toLowerCase()}, délai {x.delai}</small>
            </span>
            <span className={`sig-badge st-${x.statut} ${x.enRetard ? "resp-retard" : ""}`}>
              {x.enRetard ? "En retard" : LIBELLES[x.statut]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <h2>Interventions en cours</h2>
      {tableau(liste.filter((x) => ["PRIS_EN_CHARGE", "EN_COURS"].includes(x.statut))
        .sort((a, b) => a.delai.localeCompare(b.delai)))}
      <h2>Historique</h2>
      {tableau(liste.filter((x) => x.statut === "RESOLU"))}
    </>
  );
}

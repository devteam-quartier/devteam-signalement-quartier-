import { Link } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";
import { Badge, Entete, Vide } from "../../components/moderation/UI";
import { date, libelle } from "../../components/moderation/formats";

function Tableau({ lignes, vide }) {
  return (
    <div className="mod-table">
      <table>
        <thead><tr>
          {["Signalement", "Service", "Agent", "Priorité", "Délai", "Statut", "Actions"].map((t) => <th key={t}>{t}</th>)}
        </tr></thead>
        <tbody>
          {lignes.map((x) => (
            <tr key={x.id} className={x.enRetard ? "urgent" : ""}>
              <td><strong>{x.titre}</strong></td>
              <td>{x.service}</td>
              <td>{x.agent}</td>
              <td>{libelle(x.priorite)}</td>
              <td>{date(x.delai)}</td>
              <td>{x.enRetard ? <Badge code="REJETE" texte="En retard" /> : <Badge code={x.statut} />}</td>
              <td><Link className="mod-btn" to={`/responsable/signalements/${x.id}`}>Examiner</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!lignes.length && <Vide texte={vide} />}
    </div>
  );
}

export default function Suivi() {
  const liste = useSignalements();
  return (
    <>
      <Entete titre="Suivi des délais" sousTitre="Interventions en cours et terminées" />
      {!liste ? <p className="mod-vide">Chargement…</p> : (
        <>
          <h2>Interventions en cours</h2>
          <Tableau vide="Aucune intervention en cours."
            lignes={liste.filter((x) => ["PRIS_EN_CHARGE", "EN_COURS"].includes(x.statut))
              .sort((a, b) => a.delai.localeCompare(b.delai))} />
          <h2>Historique</h2>
          <Tableau vide="Aucune intervention terminée." lignes={liste.filter((x) => x.statut === "RESOLU")} />
        </>
      )}
    </>
  );
}

import { Link } from "react-router-dom";
import { Badge, Vide } from "../moderation/UI";
import Icone from "../moderation/Icone";
import { date, libelle } from "../moderation/formats";

export default function ListeSignalements({ liste, vide }) {
  if (!liste.length) return <Vide texte={vide} />;
  return (
    <div>
      {liste.map((x) => (
        <div className="mod-ligne" key={x.id}>
          {x.photo ? <img className="mod-mini" src={x.photo} alt="" />
            : <span className="mod-mini"><Icone nom="photo" /></span>}
          <div>
            <strong>{x.titre}</strong><br />
            <small>{libelle(x.categorie)}, {x.quartier}. {date(x.date)}</small>
          </div>
          <Badge code={x.statut} />
          <Link className="mod-btn" to={`/responsable/signalements/${x.id}`}>Examiner</Link>
        </div>
      ))}
    </div>
  );
}

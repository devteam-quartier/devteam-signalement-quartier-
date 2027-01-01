import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";
import { Badge, Entete, Vide } from "../../components/moderation/UI";
import { STATUTS, date, libelle } from "../../components/moderation/formats";

const LIBELLES = { ...STATUTS, SIGNALE: "Signalé" };
const ETAPES = ["SIGNALE", "VALIDE", "PRIS_EN_CHARGE", "EN_COURS", "RESOLU"];

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const liste = useSignalements();
  const [photoAbsente, setPhotoAbsente] = useState(null);

  if (!liste) return <p className="mod-vide">Chargement…</p>;
  const x = liste.find((y) => y.id === Number(id));
  if (!x) return <Vide texte="Signalement introuvable." />;

  const historique = x.historique || [];
  const actuelle = ETAPES.indexOf(x.statut);
  const infos = [
    ["Catégorie", libelle(x.categorie)],
    ["Quartier", x.quartier],
    ["Signalé le", date(x.date)],
    ["Service", x.service],
    ["Agent", x.agent],
    ["Délai cible", date(x.delai)]
  ].filter(([, v]) => v);

  return (
    <>
      <button type="button" className="mod-btn" style={{ alignSelf: "flex-start" }} onClick={() => navigate(-1)}>Retour</button>
      <Entete titre="Détail du signalement">
        {x.enRetard ? <Badge code="REJETE" texte="En retard" /> : <Badge code={x.statut} />}
      </Entete>
      <div className="mod-large">
        <div className="mod-pile">
          <section className="mod-carte">
            <h2>{x.titre}</h2>
            <p>{x.description}</p>
          </section>
          <section className="mod-carte">
            <h2>Photo</h2>
            {x.photo && photoAbsente !== x.photo ? (
              <img className="mod-grande" src={x.photo} onError={() => setPhotoAbsente(x.photo)}
                alt={`Photo du signalement : ${x.titre}`} style={{ cursor: "default" }} />
            ) : (
              <p className="mod-doux">{x.photo ? "Photo introuvable sur ce serveur." : "Aucune photo disponible."}</p>
            )}
          </section>
        </div>
        <div className="mod-pile">
          <section className="mod-carte">
            <h2>Informations</h2>
            <ul className="resp-frise" aria-label="Progression du signalement">
              {ETAPES.map((e, i) => (
                <li key={e} className={i <= actuelle ? "fait" : ""} aria-current={i === actuelle ? "step" : undefined}>
                  {LIBELLES[e]}
                </li>
              ))}
            </ul>
            <dl className="resp-infos">
              {infos.map(([nom, valeur]) => <div key={nom}><dt>{nom}</dt><dd>{valeur}</dd></div>)}
            </dl>
            {["VALIDE", "PRIS_EN_CHARGE"].includes(x.statut) && (
              <Link className="mod-btn principal" to={`/responsable/demandes/${x.id}`}>
                {x.statut === "VALIDE" ? "Affecter ce signalement" : "Réaffecter"}
              </Link>
            )}
          </section>
          <section className="mod-carte">
            <h2>Historique</h2>
            {!historique.length && <Vide texte="Aucun historique détaillé n'est renvoyé par l'API pour le moment." />}
            {historique.map((e, i) => (
              <div className="mod-ligne" key={i}>
                <div><strong>{LIBELLES[e.statut] || e.statut}</strong><br /><small>{e.date}, {e.auteur}</small></div>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}

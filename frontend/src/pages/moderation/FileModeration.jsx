import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useDonnees from "../../hooks/useDonnees";
import { Badge, Entete, Etat, Filtres, Stats, Vide } from "../../components/moderation/UI";
import Icone from "../../components/moderation/Icone";
import { contient, date, libelle, uniques } from "../../components/moderation/formats";

const PAR_PAGE = 8;

export default function FileModeration() {
  const { donnees, erreur } = useDonnees("/signalements");
  const [params, setParams] = useSearchParams();
  const recherche = params.get("q") || "";
  const [filtres, setFiltres] = useState({ statut: "SIGNALE", categorie: "", quartier: "", periode: "", urgence: "" });
  const [page, setPage] = useState(1);

  const filtrer = (cle) => (valeur) => {
    setFiltres((f) => ({ ...f, [cle]: valeur }));
    setPage(1);
  };
  const chercher = (q) => {
    setParams(q ? { q } : {}, { replace: true });
    setPage(1);
  };

  return (
    <>
      <Entete titre="File de modération" sousTitre="Vérifiez les signalements avant leur publication" />
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const attente = liste.filter((s) => s.statut === "SIGNALE");
        const aujourdhui = new Date().toDateString();
        const jours = { "Aujourd’hui": 1, "7 derniers jours": 7, "30 derniers jours": 30 }[filtres.periode];
        // eslint-disable-next-line react-hooks/purity
        const maintenant = Date.now();
        const resultat = liste.filter((s) =>
          contient(recherche, s.titre, s.description, s.citoyen) &&
          (!filtres.statut || s.statut === filtres.statut) &&
          (!filtres.categorie || s.categorie === filtres.categorie) &&
          (!filtres.quartier || s.quartier === filtres.quartier) &&
          (!filtres.urgence || (filtres.urgence === "Urgent") === s.urgent) &&
          (!jours || (jours === 1
            ? new Date(s.date).toDateString() === aujourdhui
            : maintenant - new Date(s.date) < jours * 86400000)));
        const pages = Math.max(1, Math.ceil(resultat.length / PAR_PAGE));
        const courante = Math.min(page, pages);
        const visibles = resultat.slice((courante - 1) * PAR_PAGE, courante * PAR_PAGE);

        return (
          <>
            <Stats items={[
              ["En attente", attente.length, "orange", "horloge"],
              ["Urgents", attente.filter((s) => s.urgent).length, "rouge", "alerte"],
              ["Reçus aujourd’hui", liste.filter((s) => new Date(s.date).toDateString() === aujourdhui).length, "bleu", "file"]
            ]} />
            <Filtres recherche={recherche} setRecherche={chercher} placeholder="Rechercher un signalement…"
              listes={[
                ["Statut", filtres.statut, filtrer("statut"), uniques(liste, "statut")],
                ["Catégorie", filtres.categorie, filtrer("categorie"), uniques(liste, "categorie")],
                ["Quartier", filtres.quartier, filtrer("quartier"), uniques(liste, "quartier")],
                ["Date", filtres.periode, filtrer("periode"), ["Aujourd’hui", "7 derniers jours", "30 derniers jours"]],
                ["Urgence", filtres.urgence, filtrer("urgence"), ["Urgent", "Normal"]]
              ]} />
            <div className="mod-table">
              <table>
                <thead><tr>
                  {["Photo", "Signalement", "Catégorie", "Quartier", "Citoyen", "Date", "Statut", "Actions"]
                    .map((t) => <th key={t}>{t}</th>)}
                </tr></thead>
                <tbody>
                  {visibles.map((s) => (
                    <tr key={s.id} className={s.urgent ? "urgent" : ""}>
                      <td>{s.photo ? <img className="mod-mini" src={s.photo} alt="" />
                        : <span className="mod-mini"><Icone nom="photo" /></span>}</td>
                      <td><strong>{s.titre}</strong>{s.urgent && <><br /><small>Urgent</small></>}</td>
                      <td>{libelle(s.categorie)}</td>
                      <td>{s.quartier}</td>
                      <td>{s.citoyen}</td>
                      <td>{date(s.date)}</td>
                      <td><Badge code={s.statut} /></td>
                      <td><Link className="mod-btn" to={`/moderateur/signalements/${s.id}`}>Examiner</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibles.length && <Vide texte={filtres.statut === "SIGNALE" && !attente.length
                ? "Aucun signalement en attente" : "Aucun résultat pour ces filtres"} />}
            </div>
            <div className="mod-actions fin">
              <small>{resultat.length} résultat(s), page {courante} sur {pages}</small>
              <button type="button" className="mod-btn" disabled={courante === 1} onClick={() => setPage(courante - 1)}>Précédent</button>
              <button type="button" className="mod-btn" disabled={courante === pages} onClick={() => setPage(courante + 1)}>Suivant</button>
            </div>
          </>
        );
      }}</Etat>
    </>
  );
}

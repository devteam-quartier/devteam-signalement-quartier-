import { useState } from "react";
import useDonnees from "../../hooks/useDonnees";
import { Badge, Entete, Etat, Fenetre, Filtres, Stats, Vide } from "../../components/moderation/UI";
import { contient, date, uniques } from "../../components/moderation/formats";

export default function Historique() {
  const { donnees, erreur } = useDonnees("/historique");
  const [recherche, setRecherche] = useState("");
  const [moderateur, setModerateur] = useState("");
  const [action, setAction] = useState("");
  const [type, setType] = useState("");
  const [depuis, setDepuis] = useState("");
  const [detail, setDetail] = useState(null);

  return (
    <>
      <Entete titre="Historique de modération" sousTitre="Toutes les décisions, en lecture seule" />
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const nombre = (a) => liste.filter((j) => j.action === a).length;
        const resultat = liste.filter((j) =>
          contient(recherche, j.action, j.cible, j.titre, j.motif) &&
          (!moderateur || j.moderateur === moderateur) &&
          (!action || j.action === action) &&
          (!type || j.type === type) &&
          (!depuis || new Date(j.date) >= new Date(`${depuis}T00:00:00`)));
        const valides = nombre("Signalement validé");
        const rejetes = nombre("Signalement rejeté");

        return (
          <>
            <Stats items={[
              ["Actions effectuées", liste.length, "bleu", "activite"],
              ["Signalements validés", valides, "vert", "bouclier"],
              ["Signalements rejetés", rejetes, "rouge", "drapeau"],
              ["Autres actions", liste.length - valides - rejetes, "orange", "bulle"]
            ]} />
            <Filtres recherche={recherche} setRecherche={setRecherche} placeholder="Rechercher une action…"
              listes={[
                ["Modérateur", moderateur, setModerateur, uniques(liste, "moderateur")],
                ["Action", action, setAction, uniques(liste, "action")],
                ["Contenu", type, setType, uniques(liste, "type")]
              ]} />
            <label className="mod-actions">Depuis le
              <input type="date" value={depuis} onChange={(e) => setDepuis(e.target.value)} />
            </label>
            <div className="mod-table">
              <table>
                <thead><tr>{["Date et heure", "Modérateur", "Action", "Concerne", "Motif", "Résultat", ""]
                  .map((t) => <th key={t}>{t}</th>)}</tr></thead>
                <tbody>
                  {resultat.map((j) => (
                    <tr key={j.id}>
                      <td>{date(j.date, true)}</td>
                      <td>{j.moderateur}</td>
                      <td><strong>{j.action}</strong></td>
                      <td>{j.titre || j.cible}</td>
                      <td>{j.motif}</td>
                      <td>{j.nouveau && <Badge code={j.nouveau} />}</td>
                      <td><button type="button" className="mod-btn" onClick={() => setDetail(j)}>Détail</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!resultat.length && <Vide texte="Aucune action trouvée" />}
            </div>
          </>
        );
      }}</Etat>
      {detail && (
        <Fenetre titre={detail.action} fermer={() => setDetail(null)}>
          <p>Par <strong>{detail.moderateur}</strong>, le {date(detail.date, true)}</p>
          {detail.titre && <p><strong>Signalement :</strong> {detail.titre}</p>}
          <p><strong>Contenu :</strong> {detail.cible}</p>
          {detail.motif && <p><strong>Motif :</strong> {detail.motif}</p>}
          {detail.nouveau && <div className="mod-actions">
            <Badge code={detail.ancien} /> vers <Badge code={detail.nouveau} /></div>}
        </Fenetre>
      )}
    </>
  );
}

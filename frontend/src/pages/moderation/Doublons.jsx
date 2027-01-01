import { useState } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import useDonnees from "../../hooks/useDonnees";
import useAction from "../../hooks/useAction";
import { Badge, Entete, Etat, Filtres, Stats, Vide } from "../../components/moderation/UI";
import { contient, date, libelle } from "../../components/moderation/formats";

function Fiche({ lettre, s }) {
  return (
    <article className="mod-carte">
      <h2>Signalement {lettre} : {s.titre}</h2>
      {s.photo ? <img className="mod-grande" src={s.photo} alt={s.titre} /> : <p className="mod-doux">Sans photo</p>}
      <p>{s.description}</p>
      <small>{s.quartier}, {s.adresse || "adresse non précisée"}. {s.citoyen}, {date(s.date)}. {s.soutiens} soutien(s).</small>
      <div><Badge code={s.statut} /></div>
    </article>
  );
}

export default function Doublons() {
  const { donnees, erreur, recharger } = useDonnees("/doublons");
  const [ouvrir, fenetre] = useAction(recharger);
  const [recherche, setRecherche] = useState("");
  const [choix, setChoix] = useState(null);

  return (
    <>
      <Entete titre="Gestion des doublons" sousTitre="Regroupez les signalements qui concernent un même problème" />
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const attente = liste.filter((p) => p.decision === "EN_ATTENTE" && p.a.statut !== "REJETE" && p.b.statut !== "REJETE");
        const resultat = attente.filter((p) => contient(recherche, p.a.titre, p.b.titre, p.a.quartier, p.b.quartier));
        const p = resultat.find((x) => x.id === choix) || resultat[0];

        return (
          <>
            <Stats items={[
              ["Doublons détectés", liste.length, "bleu", "doublon"],
              ["À examiner", attente.length, "orange", "horloge"],
              ["Déjà fusionnés", liste.filter((x) => x.decision === "DOUBLON_CONFIRME").length, "vert", "bouclier"]
            ]} />
            <Filtres recherche={recherche} setRecherche={setRecherche} placeholder="Rechercher par signalement ou quartier" />
            {!p ? <Vide texte="Aucun doublon à examiner" /> : (
              <>
                <div className="mod-onglets">
                  {resultat.map((x) => (
                    <button type="button" key={x.id} className={`mod-btn ${x.id === p.id ? "actif" : ""}`}
                      onClick={() => setChoix(x.id)}>{x.a.titre} ({Math.round(x.score)} %)</button>
                  ))}
                </div>
                <p className="mod-message">
                  Points communs : même catégorie ({libelle(p.a.categorie)})
                  {p.a.quartier === p.b.quartier && `, même quartier (${p.a.quartier})`}. Ressemblance estimée à {Math.round(p.score)} %.
                </p>
                <div className="mod-duo"><Fiche lettre="A" s={p.a} /><Fiche lettre="B" s={p.b} /></div>
                <MapContainer key={p.id} className="mod-plan" center={[p.a.latitude, p.a.longitude]} zoom={17}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
                  {[["A", p.a, "#2563eb"], ["B", p.b, "#f97316"]].map(([l, s, couleur]) => (
                    <CircleMarker key={l} center={[s.latitude, s.longitude]} radius={11} pathOptions={{ color: couleur }}>
                      <Tooltip permanent>{l}</Tooltip>
                    </CircleMarker>
                  ))}
                </MapContainer>
                <div className="mod-actions">
                  <button type="button" className="mod-btn principal" onClick={() => ouvrir({
                    titre: "Fusionner les signalements", chemin: `/doublons/${p.id}`,
                    donnees: { action: "FUSIONNER" },
                    texte: "Un seul signalement principal sera conservé. Les soutiens de l’autre lui seront ajoutés.",
                    champs: [{ nom: "principal", label: "Signalement à conserver",
                      options: [[p.a.id, `A : ${p.a.titre}`], [p.b.id, `B : ${p.b.titre}`]] }],
                    succes: "Fusion effectuée avec succès"
                  })}>Fusionner les signalements</button>
                  <button type="button" className="mod-btn" onClick={() => ouvrir({
                    titre: "Garder les deux séparés", chemin: `/doublons/${p.id}`,
                    donnees: { action: "SEPARER" }, texte: "Cette paire ne vous sera plus proposée.",
                    succes: "Signalements gardés séparés"
                  })}>Garder les deux séparés</button>
                </div>
              </>
            )}
          </>
        );
      }}</Etat>
      {fenetre}
    </>
  );
}

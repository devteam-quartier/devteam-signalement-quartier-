import { useState } from "react";
import useDonnees from "../../hooks/useDonnees";
import useAction from "../../hooks/useAction";
import { Entete, Etat, Stats, Vide } from "../../components/moderation/UI";
import { date, libelle } from "../../components/moderation/formats";

const ANOMALIES = ["Visage visible", "Plaque d’immatriculation visible", "Visage et Plaque visibles"];

export default function Photos() {
  const { donnees, erreur, recharger } = useDonnees("/photos");
  const [ouvrir, fenetre] = useAction(recharger);
  const [choix, setChoix] = useState(null);

  return (
    <>
      <Entete titre="Vérification des photos"
        sousTitre="Protégez la vie privée des citoyens : repérez les visages et les plaques" />
      <Etat donnees={donnees} erreur={erreur}>{(d) => {
        const p = d.aVerifier.find((x) => x.id === choix) || d.aVerifier[0];
        const decider = (decision, titre, texte, bouton) => () => ouvrir({
          titre, texte, bouton, danger: decision !== "AUCUNE",
          chemin: `/photos/${p.id}`, donnees: { decision },
          champs: decision === "AUCUNE" ? [] : [{ nom: "anomalie", label: "Ce que montre la photo", options: ANOMALIES }],
          succes: "Décision enregistrée"
        });

        return (
          <>
            <Stats items={[
              ["Photos à vérifier", d.aVerifier.length, "orange", "photo"],
              ["Rejets pour visage", d.visages, "rouge", "profil"],
              ["Rejets pour plaque", d.plaques, "rouge", "alerte"]
            ]} />
            {!p ? <Vide texte="Toutes les photos ont été vérifiées" /> : (
              <div className="mod-large">
                <section className="mod-carte">
                  <img className="mod-grande" src={p.photo} alt={p.titre} />
                  <div className="mod-actions">
                    <button type="button" className="mod-btn succes" onClick={decider("AUCUNE",
                      "Aucune anomalie", "La photo sera marquée comme vérifiée.", "Confirmer")}>Aucune anomalie</button>
                    <button type="button" className="mod-btn" onClick={decider("NOUVELLE",
                      "Demander une nouvelle photo",
                      "La photo sera supprimée définitivement et le citoyen invité à en envoyer une autre.",
                      "Supprimer et demander")}>Demander une nouvelle photo</button>
                    <button type="button" className="mod-btn danger" onClick={decider("REJETER",
                      "Rejeter la photo", "Attention : la photo sera supprimée définitivement.",
                      "Rejeter la photo")}>Rejeter la photo</button>
                  </div>
                </section>
                <div className="mod-pile">
                  <section className="mod-carte">
                    <h2>{p.titre}</h2>
                    <p>{p.citoyen}. {libelle(p.categorie)}. {date(p.date)}.</p>
                  </section>
                  <section className="mod-carte">
                    <h2>En attente ({d.aVerifier.length})</h2>
                    {d.aVerifier.map((x) => (
                      <div className="mod-ligne" key={x.id}>
                        <img className="mod-mini" src={x.photo} alt="" />
                        <div><strong>{x.titre}</strong></div>
                        <button type="button" className="mod-btn" disabled={x.id === p.id}
                          onClick={() => setChoix(x.id)}>Voir</button>
                      </div>
                    ))}
                  </section>
                </div>
              </div>
            )}
          </>
        );
      }}</Etat>
      {fenetre}
    </>
  );
}

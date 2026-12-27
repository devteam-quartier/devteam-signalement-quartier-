import { useState } from "react";
import useDonnees from "../../hooks/useDonnees";
import useAction from "../../hooks/useAction";
import { Badge, Entete, Etat, Filtres, Stats, Vide } from "../../components/moderation/UI";
import { date, uniques } from "../../components/moderation/formats";

const STATUTS = { EN_ATTENTE: "En attente", ABUS_CONFIRME: "Abus confirmé", CLASSE: "Classé", MASQUE: "Masqué" };
const COULEURS = { EN_ATTENTE: "EN_ATTENTE", ABUS_CONFIRME: "REJETE", CLASSE: "ACTIF", MASQUE: "MASQUE" };

export default function ContenusSignales() {
  const { donnees, erreur, recharger } = useDonnees("/denonciations");
  const [ouvrir, fenetre] = useAction(recharger);
  const [type, setType] = useState("");
  const [motif, setMotif] = useState("");
  const [statut, setStatut] = useState("");
  const [choix, setChoix] = useState(null);

  return (
    <>
      <Entete titre="Contenus signalés" sousTitre="Examinez les contenus dénoncés par la communauté" />
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const attente = liste.filter((d) => d.statut === "EN_ATTENTE").length;
        const resultat = liste.filter((d) =>
          (!type || d.type === type) && (!motif || d.motif === motif) && (!statut || STATUTS[d.statut] === statut));
        const d = liste.find((x) => x.ref === choix);
        const bouton = (action, texte, classe = "") => (
          <button type="button" className={`mod-btn ${classe}`} onClick={() => ouvrir({
            titre: texte, chemin: `/denonciations/${d.ref}`, donnees: { action },
            danger: action !== "CLASSER",
            texte: "Cette décision sera enregistrée dans l’historique.", succes: "Décision enregistrée"
          })}>{texte}</button>
        );

        return (
          <>
            <Stats items={[
              ["Signalements reçus", liste.length, "bleu", "drapeau"],
              ["En attente", attente, "orange", "horloge"],
              ["Traités", liste.length - attente, "vert", "bouclier"]
            ]} />
            <Filtres listes={[
              ["Type", type, setType, uniques(liste, "type")],
              ["Motif", motif, setMotif, uniques(liste, "motif")],
              ["Statut", statut, setStatut, Object.values(STATUTS)]
            ]} />
            <div className={d ? "mod-large" : ""}>
              <div className="mod-table">
                <table>
                  <thead><tr>{["Contenu concerné", "Auteur du contenu", "Dénoncé par", "Motif", "Date", "Statut", ""]
                    .map((t) => <th key={t}>{t}</th>)}</tr></thead>
                  <tbody>
                    {resultat.map((x) => (
                      <tr key={x.ref} className={x.ref === choix ? "choisi" : ""}>
                        <td>{x.texte.slice(0, 60)}</td>
                        <td>{x.auteur}</td>
                        <td>{x.denonciateur}</td>
                        <td>{x.motif}</td>
                        <td>{date(x.date)}</td>
                        <td><Badge code={COULEURS[x.statut]} texte={STATUTS[x.statut]} /></td>
                        <td><button type="button" className="mod-btn" onClick={() => setChoix(x.ref)}>Examiner</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!resultat.length && <Vide texte="Aucun contenu dénoncé" />}
              </div>
              {d && (
                <section className="mod-carte">
                  <h2>Contenu dénoncé ({d.type})</h2>
                  <p className="mod-message">{d.texte}</p>
                  <p><strong>Écrit par :</strong> {d.auteur}</p>
                  <p><strong>Dénoncé par :</strong> {d.denonciateur}</p>
                  <p><strong>Motif :</strong> {d.motif}</p>
                  {d.statut === "EN_ATTENTE" && (
                    <>
                      {bouton("CONFIRMER", "Confirmer l’abus", "danger")}
                      {bouton("MASQUER", "Masquer le contenu")}
                      {bouton("CLASSER", "Classer sans suite")}
                      <button type="button" className="mod-btn danger" onClick={() => ouvrir({
                        titre: "Supprimer le contenu", danger: true,
                        texte: "Suppression définitive de la base. Elle reste notée dans l’historique.",
                        ...(d.type === "commentaire"
                          ? { chemin: `/commentaires/${d.idContenu}`, donnees: { action: "SUPPRIMER" } }
                          : { chemin: `/signalements/${d.idContenu}/supprimer`, initial: { motif: d.motif },
                            champs: [{ nom: "motif", label: "Motif de la suppression" }] }),
                        succes: "Contenu supprimé"
                      })}>Supprimer définitivement</button>
                    </>
                  )}
                </section>
              )}
            </div>
          </>
        );
      }}</Etat>
      {fenetre}
    </>
  );
}

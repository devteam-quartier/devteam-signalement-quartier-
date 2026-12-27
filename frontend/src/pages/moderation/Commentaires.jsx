import { useState } from "react";
import useDonnees from "../../hooks/useDonnees";
import useAction from "../../hooks/useAction";
import { Badge, Entete, Etat, Filtres, Stats, Vide } from "../../components/moderation/UI";
import { contient, date, uniques } from "../../components/moderation/formats";

const LIBELLES = { PUBLIE: "Publié", A_VERIFIER: "À vérifier", MASQUE: "Masqué", SUPPRIME: "Supprimé" };

export default function Commentaires() {
  const { donnees, erreur, recharger } = useDonnees("/commentaires");
  const [ouvrir, fenetre] = useAction(recharger);
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("");
  const [titre, setTitre] = useState("");
  const [motif, setMotif] = useState("");

  return (
    <>
      <Entete titre="Modération des commentaires" sousTitre="Gérez les échanges et gardez un espace respectueux" />
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const nombre = (s) => liste.filter((c) => c.statut === s).length;
        const resultat = liste.filter((c) =>
          contient(recherche, c.contenu, c.auteur) &&
          (!statut || LIBELLES[c.statut] === statut) &&
          (!titre || c.titre === titre) &&
          (!motif || c.motifs.includes(motif)))
          .sort((a, b) => (b.statut === "A_VERIFIER") - (a.statut === "A_VERIFIER"));
        const bouton = (c, action, texte, classe = "") => (
          <button type="button" className={`mod-btn ${classe}`} onClick={() => ouvrir({
            titre: texte, chemin: `/commentaires/${c.id}`, donnees: { action },
            danger: action === "SUPPRIMER",
            texte: action === "SUPPRIMER"
              ? "Cette suppression est définitive. Une copie reste dans l’historique." : `« ${c.contenu} »`,
            succes: "Commentaire mis à jour"
          })}>{texte}</button>
        );

        return (
          <>
            <Stats items={[
              ["À vérifier", nombre("A_VERIFIER"), "orange", "bulle"],
              ["Masqués", nombre("MASQUE"), "bleu", "bouclier"],
              ["Supprimés", nombre("SUPPRIME"), "rouge", "alerte"]
            ]} />
            <Filtres recherche={recherche} setRecherche={setRecherche} placeholder="Rechercher un commentaire…"
              listes={[
                ["Statut", statut, setStatut, Object.values(LIBELLES)],
                ["Signalement", titre, setTitre, uniques(liste, "titre")],
                ["Motif", motif, setMotif, [...new Set(liste.flatMap((c) => c.motifs))]]
              ]} />
            {!resultat.length && <Vide texte="Aucun commentaire" />}
            {resultat.map((c) => (
              <article key={`${c.statut}-${c.id}`} className={`mod-carte ${c.statut === "A_VERIFIER" ? "urgent" : ""}`}>
                <div className="mod-actions">
                  {c.avatar ? <img className="mod-avatar" src={c.avatar} alt="" />
                    : <span className="mod-avatar">{c.auteur?.[0]}</span>}
                  <strong>{c.auteur}</strong>
                  <small>{date(c.date, true)}. Sur « {c.titre} ». {c.signalements} dénonciation(s).</small>
                  <Badge code={c.statut} texte={LIBELLES[c.statut]} />
                </div>
                <p>{c.contenu}</p>
                {c.statut !== "SUPPRIME" && (
                  <div className="mod-actions">
                    {c.statut === "MASQUE"
                      ? bouton(c, "RESTAURER", "Restaurer le commentaire")
                      : bouton(c, "MASQUER", "Masquer le commentaire")}
                    {bouton(c, "SUPPRIMER", "Supprimer le commentaire", "danger")}
                    {c.statut === "A_VERIFIER" && bouton(c, "IGNORER", "Ignorer")}
                  </div>
                )}
              </article>
            ))}
          </>
        );
      }}</Etat>
      {fenetre}
    </>
  );
}

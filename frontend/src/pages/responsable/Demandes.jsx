import { useState } from "react";
import useSignalements from "../../hooks/useSignalements";
import ListeSignalements from "../../components/responsable/ListeSignalements";

export default function Demandes() {
  const liste = useSignalements();
  const [recherche, setRecherche] = useState("");
  if (!liste) return <p>Chargement...</p>;
  const q = recherche.toLowerCase();
  const resultats = liste.filter(
    (x) => x.statut === "VALIDE" && `${x.titre} ${x.categorie} ${x.quartier}`.toLowerCase().includes(q)
  );
  return (
    <>
      <input type="search" aria-label="Rechercher" placeholder="Rechercher par titre, catégorie ou quartier"
        value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      <p className="resp-total">{resultats.length} demande(s) à affecter</p>
      <ListeSignalements liste={resultats} vide="Aucune demande ne correspond." />
    </>
  );
}

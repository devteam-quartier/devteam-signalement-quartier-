import { useSearchParams } from "react-router-dom";
import useSignalements from "../../hooks/useSignalements";
import ListeSignalements from "../../components/responsable/ListeSignalements";
import { Entete, Filtres } from "../../components/moderation/UI";
import { contient } from "../../components/moderation/formats";

export default function Demandes() {
  const liste = useSignalements();
  const [params, setParams] = useSearchParams();
  const recherche = params.get("q") || "";

  const resultats = (liste || []).filter(
    (x) => x.statut === "VALIDE" && contient(recherche, x.titre, x.categorie, x.quartier)
  );

  return (
    <>
      <Entete titre="Demandes à affecter" sousTitre="Signalements validés en attente d’un service" />
      {!liste ? <p className="mod-vide">Chargement…</p> : (
        <>
          <Filtres recherche={recherche} setRecherche={(q) => setParams(q ? { q } : {}, { replace: true })}
            placeholder="Rechercher par titre, catégorie ou quartier" />
          <small>{resultats.length} demande(s) à affecter</small>
          <section className="mod-carte">
            <ListeSignalements liste={resultats} vide="Aucune demande ne correspond." />
          </section>
        </>
      )}
    </>
  );
}

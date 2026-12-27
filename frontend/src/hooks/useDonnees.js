import { useCallback, useEffect, useState } from "react";
import { lire } from "../services/moderationService";

// Charge une ressource de l'API de modération et permet de la recharger
export default function useDonnees(chemin) {
  const [etat, setEtat] = useState({ chemin: null, donnees: null, erreur: "" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let actif = true;
    lire(chemin)
      .then((donnees) => actif && setEtat({ chemin, donnees, erreur: "" }))
      .catch((e) => actif && setEtat({
        chemin, donnees: null,
        erreur: e.response?.data?.message || "Impossible de contacter le serveur."
      }));
    return () => { actif = false; };
  }, [chemin, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);

  // Actualisation automatique : les changements de la base apparaissent sans recharger la page
  useEffect(() => {
    const minuteur = setInterval(recharger, 15000);
    return () => clearInterval(minuteur);
  }, [recharger]);
  const aJour = etat.chemin === chemin;
  return {
    donnees: aJour ? etat.donnees : null,
    erreur: aJour ? etat.erreur : "",
    recharger
  };
}

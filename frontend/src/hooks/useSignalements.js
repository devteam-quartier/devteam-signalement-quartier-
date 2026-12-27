import { useEffect, useState } from "react";
import { listerSignalements } from "../services/responsableService";

const ESSAIS = 3;

export default function useSignalements() {
  const [liste, setListe] = useState(null);

  useEffect(() => {
    let actif = true;

    const charger = (essai) =>
      listerSignalements()
        .then((resultat) => { if (actif) setListe(resultat); })
        .catch((e) => {
          console.error("Chargement des signalements :", e.response?.data || e.message);
          if (!actif) return;
          if (essai < ESSAIS) {
            setTimeout(() => { if (actif) charger(essai + 1); }, 2000);
          } else {
            // Liste vide marquée "erreur" : ce n'est pas la même chose que "aucun signalement"
            setListe(Object.assign([], { erreur: true }));
          }
        });

    charger(1);
    return () => { actif = false; };
  }, []);

  return liste;
}

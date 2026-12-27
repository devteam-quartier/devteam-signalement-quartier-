import { useEffect, useState } from "react";
import { listerSignalements } from "../services/responsableService";

export default function useSignalements() {
  const [liste, setListe] = useState(null);
  useEffect(() => {
    let actif = true;
    listerSignalements()
      .then((resultat) => { if (actif) setListe(resultat); })
      .catch((e) => {
        console.error("Chargement des signalements :", e.response?.data || e.message);
        if (actif) setListe([]);
      });
    return () => { actif = false; };
  }, []);
  return liste;
}

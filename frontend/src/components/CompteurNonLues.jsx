import { useEffect, useState } from "react";
import api from "../services/api";
import "./CompteurNonLues.css";

// Pastille rouge de la cloche, actualisée toutes les 10 secondes
export default function CompteurNonLues({ chemin }) {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let actif = true;
    const charger = () =>
      api.get(chemin)
        .then(({ data }) => {
          const liste = Array.isArray(data) ? data : data.notifications || [];
          if (actif) setTotal(liste.filter((n) => !n.lu).length);
        })
        .catch(() => {});
    charger();
    const minuteur = setInterval(charger, 10000);
    window.addEventListener("notifications-changees", charger);
    return () => {
      actif = false;
      clearInterval(minuteur);
      window.removeEventListener("notifications-changees", charger);
    };
  }, [chemin]);

  if (!total) return null;
  return <span className="compteur-non-lues" aria-label={`${total} non lues`}>{total > 99 ? "99+" : total}</span>;
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listerNotifications, marquerLues } from "../../services/responsableService";
import { Entete, Vide } from "../../components/moderation/UI";
import Icone from "../../components/moderation/Icone";
import { date } from "../../components/moderation/formats";

const ONGLETS = { "Toutes": () => true, "Non lues": (n) => !n.lu };

export default function Notifications() {
  const [liste, setListe] = useState(null);
  const [onglet, setOnglet] = useState("Toutes");
  const [erreur, setErreur] = useState("");

  // Chargement à l'ouverture, puis toutes les 10 secondes
  useEffect(() => {
    const charger = () =>
      listerNotifications()
        .then((resultat) => { setListe(resultat); setErreur(""); })
        .catch((e) => setErreur(e.response?.data?.message || "Notifications indisponibles."));
    charger();
    const minuteur = setInterval(charger, 10000);
    return () => clearInterval(minuteur);
  }, []);

  // Sans identifiant : tout marquer comme lu
  const lire = async (id) => {
    try {
      await marquerLues(id ? [id] : undefined);
      setListe((ancienne) => ancienne?.map((n) => (!id || n.id === id ? { ...n, lu: true } : n)));
      window.dispatchEvent(new Event("notifications-changees"));
    } catch (e) {
      setErreur(e.response?.data?.message || "Impossible de mettre à jour les notifications.");
    }
  };

  const resultat = (liste || []).filter(ONGLETS[onglet]);

  return (
    <>
      <Entete titre="Notifications">
        <button type="button" className="mod-btn" onClick={() => lire()}>Tout marquer comme lu</button>
      </Entete>
      <div className="mod-onglets">
        {Object.keys(ONGLETS).map((o) => (
          <button type="button" key={o} className={`mod-btn ${o === onglet ? "actif" : ""}`} onClick={() => setOnglet(o)}>{o}</button>
        ))}
      </div>
      {erreur && <p className="mod-message erreur" role="alert">{erreur}</p>}
      {!liste && !erreur && <p className="mod-vide">Chargement…</p>}
      {liste && !resultat.length && <Vide texte="Vous êtes à jour ! Aucune nouvelle notification" />}
      {resultat.map((n) => (
        <article className="mod-carte" key={n.id}>
          <div className="mod-actions">
            {!n.lu && <span className="mod-point" title="Non lue" />}
            <Icone nom="cloche" />
            <span style={{ flex: 1, fontWeight: n.lu ? 400 : 600 }}>{n.message}<br /><small>{date(n.date)}</small></span>
            {!n.lu && <button type="button" className="mod-btn" onClick={() => lire(n.id)}>Marquer comme lue</button>}
            {n.idSignalement && (
              <Link className="mod-btn principal" to={`/responsable/signalements/${n.idSignalement}`}
                onClick={() => !n.lu && lire(n.id)}>Examiner</Link>
            )}
          </div>
        </article>
      ))}
    </>
  );
}

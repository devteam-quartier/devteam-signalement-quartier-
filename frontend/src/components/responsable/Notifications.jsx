import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listerNotifications, marquerLues } from "../../services/responsableService";

export default function Notifications() {
  const navigate = useNavigate();
  const [liste, setListe] = useState([]);
  const [ouvert, setOuvert] = useState(false);
  const [erreur, setErreur] = useState("");

  const charger = async () => {
    try {
      setErreur("");
      setListe(await listerNotifications());
    } catch (e) {
      setErreur(e.response?.data?.message || "Notifications indisponibles.");
    }
  };
    useEffect(() => {
    listerNotifications()
      .then(setListe)
      .catch((e) => setErreur(e.response?.data?.message || "Notifications indisponibles."));
  }, []);
  const nonLues = liste.filter((n) => !n.lu).length;

  const ouvrir = async (n) => {
    try { await marquerLues([n.id]); } catch (e) { console.error(e); }
    setListe((ancienne) => ancienne.map((x) => x.id === n.id ? { ...x, lu: true } : x));
    setOuvert(false);
    if (n.idSignalement) navigate(`/responsable/signalements/${n.idSignalement}`);
  };

  const toutLire = async () => {
    try {
      await marquerLues();
      setListe((ancienne) => ancienne.map((n) => ({ ...n, lu: true })));
    } catch (e) {
      setErreur(e.response?.data?.message || "Impossible de mettre à jour les notifications.");
    }
  };

  return (
    <div className="notif">
      <button type="button" className="notif-cloche" aria-expanded={ouvert}
        aria-label={`Notifications : ${nonLues} non lues`} onClick={() => { setOuvert(!ouvert); if (!ouvert) charger(); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
        {nonLues > 0 && <b>{nonLues}</b>}
      </button>
      {ouvert && (
        <div className="notif-panneau">
          <div className="notif-tete">
            <strong>Notifications</strong>
            <button type="button" className="resp-lien" onClick={toutLire}>Tout marquer comme lu</button>
          </div>
          {erreur && <p role="alert">{erreur}</p>}
          {liste.length === 0 && !erreur && <p className="resp-info">Aucune notification.</p>}
          {liste.map((n) => (
            <button type="button" key={n.id} className={`notif-ligne ${n.lu ? "" : "non-lue"}`} onClick={() => ouvrir(n)}>
              {n.message}<small>{n.date}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

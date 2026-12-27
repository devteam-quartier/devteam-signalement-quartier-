import { useState } from "react";
import { Link } from "react-router-dom";
import useDonnees from "../../hooks/useDonnees";
import { modifier } from "../../services/moderationService";
import { Entete, Etat, Vide } from "../../components/moderation/UI";
import Icone from "../../components/moderation/Icone";
import { date } from "../../components/moderation/formats";

const ONGLETS = {
  "Toutes": () => true,
  "Non lues": (n) => !n.lu,
  "Signalements à modérer": (n) => n.type === "MOD_SIGNALEMENT",
  "Alertes": (n) => n.type !== "MOD_SIGNALEMENT"
};

const lien = (n) => {
  if (n.type === "DENONCIATION") return ["/moderateur/contenus-signales", "Voir le contenu"];
  return [`/moderateur/signalements/${n.idSignalement}`, "Examiner"];
};

export default function Notifications() {
  const { donnees, erreur, recharger } = useDonnees("/notifications");
  const [onglet, setOnglet] = useState("Toutes");
  const [echec, setEchec] = useState("");

  const lire = (chemin) =>
    modifier(chemin).then(() => {
      recharger();
      window.dispatchEvent(new Event("notifications-changees"));
    }).catch(() => setEchec("Impossible de mettre à jour la notification."));

  return (
    <>
      <Entete titre="Notifications">
        <button type="button" className="mod-btn" onClick={() => lire("/notifications/lire-tout")}>Tout marquer comme lu</button>
      </Entete>
      <div className="mod-onglets">
        {Object.keys(ONGLETS).map((o) => (
          <button type="button" key={o} className={`mod-btn ${o === onglet ? "actif" : ""}`} onClick={() => setOnglet(o)}>{o}</button>
        ))}
      </div>
      {echec && <p className="mod-message erreur">{echec}</p>}
      <Etat donnees={donnees} erreur={erreur}>{(liste) => {
        const resultat = liste.filter(ONGLETS[onglet]);
        if (!resultat.length) return <Vide texte="Vous êtes à jour ! Aucune nouvelle notification" />;
        return resultat.map((n) => (
          <article className="mod-carte" key={n.id}>
            <div className="mod-actions">
              {!n.lu && <span className="mod-point" title="Non lue" />}
              <Icone nom={n.type === "MOD_SIGNALEMENT" ? "file" : "alerte"} />
              <span style={{ flex: 1, fontWeight: n.lu ? 400 : 600 }}>{n.message}<br /><small>{date(n.date, true)}</small></span>
              {!n.lu && <button type="button" className="mod-btn" onClick={() => lire(`/notifications/${n.id}/lue`)}>Marquer comme lue</button>}
              <Link className="mod-btn principal" to={lien(n)[0]}>{lien(n)[1]}</Link>
            </div>
          </article>
        ));
      }}</Etat>
    </>
  );
}

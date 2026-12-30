import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import CompteurNonLues from "../components/CompteurNonLues";
import Icone from "../components/moderation/Icone";
import "./ModerationLayout.css";

const MENU = [
  ["", "Tableau de bord", "accueil"],
  ["file", "File de modération", "file"],
  ["contenus-signales", "Contenus signalés", "drapeau"],
  ["commentaires", "Commentaires", "bulle"],
  ["doublons", "Doublons", "doublon"],
  ["photos", "Photos", "photo"],
  ["historique", "Historique", "horloge"],
  ["notifications", "Notifications", "cloche"],
  ["profil", "Mon profil", "profil"]
];

export default function ModerationLayout() {
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  const deconnexion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("utilisateur");
    navigate("/login", { replace: true });
  };

  const chercher = (e) => {
    e.preventDefault();
    navigate(`/moderateur/file?q=${encodeURIComponent(recherche)}`);
    setRecherche("");
  };

  return (
    <div className="mod-app">
      <aside className={`mod-menu ${ouvert ? "ouvert" : ""}`}>
        <div className="mod-marque">
          <div style={{ pointerEvents: "none" }}><Brand /></div>
          <small>Espace modérateur</small>
        </div>
        <nav onClick={() => setOuvert(false)}>
          {MENU.map(([chemin, texte, icone]) => (
            <NavLink key={texte} to={`/moderateur/${chemin}`} end={!chemin}>
              <Icone nom={icone} /> {texte}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={deconnexion}><Icone nom="sortie" /> Déconnexion</button>
      </aside>
      {ouvert && <div className="mod-ombre" onClick={() => setOuvert(false)} />}

      <div className="mod-zone">
        <div className="mod-barre">
          <button type="button" className="mod-burger" onClick={() => setOuvert(true)}
            aria-label="Ouvrir le menu"><Icone nom="menu" taille={22} /></button>
          <form onSubmit={chercher}>
            <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un signalement…" aria-label="Rechercher un signalement" />
          </form>
          <Link to="/moderateur/notifications" className="mod-cloche" aria-label="Notifications">
            <Icone nom="cloche" taille={20} />
            <CompteurNonLues chemin="/moderation/notifications" />
          </Link>
          <Link to="/moderateur/profil" className="mod-compte">
            {user.photo_profil
              ? <img src={user.photo_profil} alt="" />
              : <span>{user.prenom?.[0]}{user.nom?.[0]}</span>}
            <b>{user.prenom} {user.nom}</b>
          </Link>
        </div>
        <main className="mod-contenu"><Outlet /></main>
      </div>
    </div>
  );
}

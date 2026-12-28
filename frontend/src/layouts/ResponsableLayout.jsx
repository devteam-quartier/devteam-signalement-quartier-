import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import CompteurNonLues from "../components/CompteurNonLues";
import Icone from "../components/moderation/Icone";
// Même feuille de style que le modérateur : les deux espaces restent identiques
import "./ModerationLayout.css";
import "./ResponsableLayout.css";

const MENU = [
  ["", "Tableau de bord", "accueil"],
  ["demandes", "À affecter", "file"],
  ["suivi", "Suivi des délais", "horloge"],
  ["statistiques", "Statistiques", "activite"],
  ["notifications", "Notifications", "cloche"],
  ["profil", "Mon profil", "profil"]
];

export default function ResponsableLayout() {
  const navigate = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  const deconnexion = () => {
    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const chercher = (e) => {
    e.preventDefault();
    navigate(`/responsable/demandes?q=${encodeURIComponent(recherche)}`);
    setRecherche("");
  };

  return (
    <div className="mod-app resp-app">
      <aside className={`mod-menu ${ouvert ? "ouvert" : ""}`}>
        <div className="mod-marque">
          {/* Logo non cliquable dans l'espace responsable */}
          <Brand sansLien />
          <small>Espace responsable</small>
        </div>
        <nav onClick={() => setOuvert(false)}>
          {MENU.map(([chemin, texte, icone]) => (
            <NavLink key={texte} to={`/responsable/${chemin}`} end={!chemin}>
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
              placeholder="Rechercher une demande à affecter…" aria-label="Rechercher une demande à affecter" />
          </form>
          <Link to="/responsable/notifications" className="mod-cloche" aria-label="Notifications">
            <Icone nom="cloche" taille={20} />
            <CompteurNonLues chemin="/responsable/notifications" />
          </Link>
          <Link to="/responsable/profil" className="mod-compte">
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

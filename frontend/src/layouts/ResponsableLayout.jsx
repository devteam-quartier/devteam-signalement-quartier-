import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import Notifications from "../components/responsable/Notifications";
import "./ResponsableLayout.css";

const PAGES = [
  ["/responsable", "M3 11l9-8 9 8v10h-6v-6H9v6H3z", "Tableau de bord"],
  ["/responsable/demandes", "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z", "À affecter"],
  ["/responsable/suivi", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.700-4-2.300z", "Suivi des délais"],
  ["/responsable/statistiques", "M4 10h4v11H4zM10 3h4v18h-4zM16 14h4v7h-4z", "Statistiques"],
];

const Icone = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={d} /></svg>
);

export default function ResponsableLayout() {
  const navigate = useNavigate();
  const [profilOuvert, setProfilOuvert] = useState(false);
  const { pathname } = useLocation();
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");
  const titre = pathname.includes("/signalements/") ? "Détail du signalement"
    : [...PAGES].reverse().find(([url]) => pathname.startsWith(url))?.[2];
  const deconnecter = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="resp">
      <header>
        <div className="resp-marque">
          <Link to="/responsable"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5 7-11a7 7 0 1 0-14 0c0 6 7 11 7 11Z" /><circle cx="12" cy="10" r="2.2" /></svg> Chouf problème</Link>
          <h1>{titre}</h1>
        </div>
        <Notifications />
        <div className="resp-profil">
          <button
            type="button"
            className="resp-avatar"
            onClick={() => setProfilOuvert((v) => !v)}
            aria-expanded={profilOuvert}
            aria-label="Ouvrir le menu du profil"
          >
            <span>{`${user.prenom?.[0] || ""}${user.nom?.[0] || ""}`.toUpperCase() || "R"}</span>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
          </button>
          {profilOuvert && (
            <div className="resp-profil-menu">
              <strong>{[user.prenom, user.nom].filter(Boolean).join(" ") || "Responsable"}</strong>
              <small>Espace responsable</small>
              <button type="button" onClick={deconnecter}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3m9-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" /></svg>
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </header>
      <main><Outlet /></main>
      <nav aria-label="Navigation principale">
        {PAGES.map(([url, icone, nom]) => (
          <NavLink key={url} to={url} end={url === "/responsable"}>
            <Icone d={icone} />{nom.replace(" de bord", "").replace(" des délais", "").replace("Statistiques", "Stats")}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Users, Wrench, Tags, MapPin, LogOut, Menu, User } from "lucide-react";
import "./AdminLayout.css";

const liens = [
  ["/administrateur", "Tableau de bord", LayoutGrid],
  ["/admin/users", "Utilisateurs", Users],
  ["/admin/services", "Services", Wrench],
  ["/admin/categories", "Catégories", Tags],
  ["/admin/districts", "Quartiers", MapPin],
  ["/admin/profile", "Mon profil", User],
];

export default function AdminLayout({ children, recherche, onRecherche }) {
  const [ouvert, setOuvert] = useState(false);
  const navigate = useNavigate();
  const u = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  const deconnexion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("utilisateur");
    navigate("/login", { replace: true });
  };

  return (
    <div className="adm">
      {ouvert && <div className="adm-voile" onClick={() => setOuvert(false)} />}
      <aside className={ouvert ? "adm-menu ouvert" : "adm-menu"}>
        <Link to="/administrateur" className="adm-marque">
          <MapPin /> <b>Chouf <span>problème</span></b>
          <small>Espace administrateur</small>
        </Link>
        <nav>
          {liens.map(([to, nom, Icone]) => (
            <NavLink key={to} to={to} end onClick={() => setOuvert(false)}>
              <Icone size={18} /> {nom}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={deconnexion}><LogOut size={18} /> Déconnexion</button>
      </aside>
      <div className="adm-corps">
        <header className="adm-haut">
          <button type="button" className="adm-burger" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu"><Menu /></button>
          {onRecherche && (
            <input type="search" value={recherche} onChange={(e) => onRecherche(e.target.value)} placeholder="Rechercher un utilisateur..." aria-label="Rechercher un utilisateur" />
          )}
          <Link to="/admin/profile" className="adm-compte" aria-label="Mon profil">
            {u.photo_profil ? <img src={u.photo_profil} alt="" /> : <i>{(u.prenom?.[0] || "") + (u.nom?.[0] || "")}</i>}
            <span>{u.prenom} {u.nom}</span>
          </Link>
        </header>
        <main className="adm-contenu">{children}</main>
      </div>
    </div>
  );
}

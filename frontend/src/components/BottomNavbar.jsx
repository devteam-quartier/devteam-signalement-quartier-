
import { NavLink } from "react-router-dom";
import "./BottomNavbar.css";

export default function BottomNavbar() {
  return (
    <nav className="bottom-navbar" aria-label="Navigation principale">

      <NavLink to="/home" end className="bottom-nav-item">
        <span className="bottom-nav-icon">⌂</span>
        <small>Accueil</small>
      </NavLink>

      <NavLink to="/create-report" className="bottom-nav-item">
        <span className="bottom-nav-icon">＋</span>
        <small>Signaler</small>
      </NavLink>

      <NavLink to="/my-reports" className="bottom-nav-item">
        <span className="bottom-nav-icon">▤</span>
        <small>Mes signalements</small>
      </NavLink>

      <NavLink to="/map" className="bottom-nav-item">
        <span className="bottom-nav-icon">⌖</span>
        <small>Carte</small>
      </NavLink>

      <NavLink to="/profile" className="bottom-nav-item">
        <span className="bottom-nav-icon">👤</span>
        <small>Profil</small>
      </NavLink>

    </nav>
  );
}

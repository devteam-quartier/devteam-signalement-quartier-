import { Link } from "react-router-dom";

function Navbar({ active = "home", visitor = false }) {
  const homePath = visitor ? "/visitor" : "/";
  const mapPath = visitor ? "/visitor/map" : "/map";
  const loginPath = "/login";

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      <Link className={`nav-item ${active === "home" ? "active" : ""}`} to={homePath}>
        <span className="nav-icon" aria-hidden="true">⌂</span>
        <span>Accueil</span>
      </Link>
      <Link className={`nav-item ${active === "map" ? "active" : ""}`} to={mapPath}>
        <span className="nav-icon" aria-hidden="true">⌖</span>
        <span>Carte</span>
      </Link>
      <Link className="nav-item nav-report" to={visitor ? loginPath : "/map"} aria-label="Signaler un problème">
        <span className="report-plus" aria-hidden="true">+</span>
        <span>Signaler</span>
      </Link>
      <Link className="nav-item" to={loginPath}>
        <span className="nav-icon" aria-hidden="true">♧</span>
        <span>Alertes</span>
      </Link>
      <Link className="nav-item" to={loginPath}>
        <span className="nav-icon" aria-hidden="true">◉</span>
        <span>Profil</span>
      </Link>
    </nav>
  );
}

export default Navbar;

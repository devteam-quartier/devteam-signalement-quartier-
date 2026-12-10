
import "./Logo.css";
import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/" className="app-logo">
      <span className="app-logo-icon">📍</span>

      <div className="app-logo-text">
        <strong>
          Chouf <span>problème</span>
        </strong>
        <small>Espace citoyen</small>
      </div>
    </Link>
  );
}

export default Logo;

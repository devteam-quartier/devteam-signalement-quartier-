
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import Brand from "../components/Brand";

function Login({ onRegisterClick }) {
  const navigate = useNavigate();

  // États des champs du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  // Gestion de la soumission du formulaire
  const handleSubmit = (e) => {
    e.preventDefault();

    // La vérification réelle sera ajoutée avec le backend
    setMessage(
      "La connexion sera activée après l'intégration du backend."
    );
  };

  return (
    <main className="login-page">
      <section className="login-card">

        {/* En-tête avec image et logo */}
        <header className="login-header">
          <div className="login-illustration">
            <img
              src="/images/quartier.jpg"
              alt="Vue de notre quartier"
            />
          </div>

          <div className="login-brand">
            <Brand />
            <p>Connectez-vous à votre compte</p>
          </div>
        </header>

        {/* Formulaire de connexion */}
        <div className="login-content">
          <h2>Bienvenue !</h2>

          <p className="login-description">
            Connectez-vous pour accéder à votre espace citoyen.
          </p>

          <form onSubmit={handleSubmit}>

            {/* Adresse e-mail */}
            <div className="login-field">
              <label htmlFor="email">Adresse e-mail</label>

              <input
                id="email"
                type="email"
                placeholder="Adresse e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {/* Mot de passe */}
            <div className="login-field">
              <label htmlFor="password">Mot de passe</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                {/* Afficher ou masquer le mot de passe */}
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>

            {/* Mot de passe oublié */}
            <div className="forgot-password">
              <button
                type="button"
                onClick={() =>
                  setMessage(
                    "La récupération du mot de passe sera ajoutée ensuite."
                  )
                }
              >
                Mot de passe oublié ?
              </button>
            </div>

            {/* Bouton de connexion */}
            <button type="submit" className="login-button">
              Se connecter
            </button>
          </form>

          {/* Message de retour */}
          {message && (
            <p className="login-message" role="status">
              {message}
            </p>
          )}

          <div className="login-separator">
            <span>ou</span>
          </div>

          {/* Connexion Google */}
          <button
            type="button"
            className="google-button"
            onClick={() =>
              setMessage(
                "La connexion Google sera ajoutée ultérieurement."
              )
            }
          >
            <strong>G</strong>
            Continuer avec Google
          </button>

          {/* Ouvrir la fenêtre d'inscription */}
          <p className="register-text">
            Pas encore de compte ?{" "}
            {onRegisterClick ? (
              <button
                type="button"
                className="auth-switch-button"
                onClick={onRegisterClick}
              >
                S'inscrire
              </button>
            ) : (
              <Link to="/register">S'inscrire</Link>
            )}
          </p>

          {/* Accès à la page visiteur */}
          <div className="visitor-section">
            <button
              type="button"
              className="visitor-link"
              onClick={() => navigate("/visitor")}
            >
              Accéder en tant que visiteur
            </button>
          </div>

        </div>
      </section>
    </main>
  );
}

export default Login;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import Brand from "../components/Brand";

// Correspondance entre les rôles et les futures pages d'accueil
const routesParRole = {
  CITOYEN: "/home",
  MODERATEUR: "/moderateur",
  AGENT_TECHNIQUE: "/agent-technique",
  RESPONSABLE: "/responsable",
  ADMINISTRATEUR: "/administrateur"
};

function Login({ onRegisterClick, onLoginSuccess }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          mot_de_passe: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Erreur lors de la connexion.");
        return;
      }

      const utilisateur = data.utilisateur;
      const route = routesParRole[utilisateur.nom_role];

      if (!route) {
        setMessage("Le rôle de cet utilisateur n'est pas reconnu.");
        return;
      }

      // Enregistrer la session
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem(
        "utilisateur",
        JSON.stringify(utilisateur)
      );

      // Informer App.jsx si un gestionnaire est disponible
      if (onLoginSuccess) {
        onLoginSuccess(utilisateur);
      }

      // Rediriger selon le rôle
      navigate(route, { replace: true });

    } catch (error) {
      setMessage(
        "Impossible de contacter le serveur. Vérifiez que le backend fonctionne."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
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

        <div className="login-content">
          <h2>Bienvenue !</h2>

          <p className="login-description">
            Connectez-vous pour accéder à votre espace.
          </p>

          <form onSubmit={handleSubmit}>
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

            <div className="forgot-password">
              <button
                type="button"
                onClick={() =>
                  setMessage(
                    "La récupération du mot de passe sera ajoutée ultérieurement."
                  )
                }
              >
                Mot de passe oublié ?
              </button>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>

          {message && (
            <p className="login-message" role="alert">
              {message}
            </p>
          )}

          <div className="login-separator">
            <span>ou</span>
          </div>

          <button
            type="button"
            className="google-button"
            onClick={() =>
              setMessage("La connexion Google sera ajoutée ultérieurement.")
            }
          >
            <strong>G</strong> Continuer avec Google
          </button>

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

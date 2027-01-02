
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import "./Register.css";
import api from "../services/api";

function Register({ onLoginClick }) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [photoPreview, setPhotoPreview] = useState("");
  const [photoFile, setPhotoFile] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordRules = useMemo(() => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  }), [password]);

  const passwordStrong = Object.values(passwordRules).every(Boolean);
  const passwordsMatch = password.length > 0 && password === confirmation;

  const canSubmit =
    name.trim().length >= 2 &&
    firstName.trim().length >= 2 &&
    email.includes("@") &&
    phone.trim().length >= 8 &&
    phone.trim().length <= 20 &&
    passwordStrong &&
    passwordsMatch &&
    acceptedTerms &&
    !loading;

  // Sélectionner une photo de profil
  const handlePhotoChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const typesAutorises = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!typesAutorises.includes(file.type)) {
      setFormError("Formats acceptés : JPG, PNG et WEBP.");
      setPhotoFile(null);
      setPhotoPreview((anciennePreview) => {
        if (anciennePreview) {
          URL.revokeObjectURL(anciennePreview);
        }
        return "";
      });
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("La photo ne doit pas dépasser 5 Mo.");
      setPhotoFile(null);
      setPhotoPreview((anciennePreview) => {
        if (anciennePreview) {
          URL.revokeObjectURL(anciennePreview);
        }
        return "";
      });
      event.target.value = "";
      return;
    }

    setFormError("");
    setPhotoFile(file);

    setPhotoPreview((anciennePreview) => {
      if (anciennePreview) {
        URL.revokeObjectURL(anciennePreview);
      }
      return URL.createObjectURL(file);
    });
  };


  // Envoyer les informations au backend
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!passwordStrong) {
      setFormError(
        "Le mot de passe doit contenir 8 caractères minimum, une majuscule, une minuscule et un chiffre."
      );
      return;
    }

    if (!passwordsMatch) {
      setFormError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    if (phone.trim().length < 8 || phone.trim().length > 20) {
      setFormError("Vérifiez votre numéro de téléphone.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("nom", name.trim());
      formData.append("prenom", firstName.trim());
      formData.append("email", email.trim());
      formData.append("telephone", phone.trim());
      formData.append("mot_de_passe", password);

      if (photoFile) {
        formData.append("photo_profil", photoFile);
      }

      await api.post("/auth/register", formData);

      setSuccess(true);

    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        "Impossible de contacter le serveur. Vérifiez que le backend fonctionne."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    if (onLoginClick) {
      onLoginClick();
    } else {
      navigate("/login");
    }
  };

  // Page de confirmation
  if (success) {
    return (
      <main className="login-page register-page">
        <section className="login-card register-card register-success-card">
          <div className="login-content register-content">
            <h2>Inscription réussie !</h2>

            <p className="login-description">
              Votre compte citoyen a été créé avec succès.
            </p>

            <p>
              Vous pouvez maintenant vous connecter avec votre adresse e-mail
              et votre mot de passe.
            </p>

            <button
              type="button"
              className="login-button"
              onClick={handleBackToLogin}
            >
              Aller à la connexion
            </button>
          </div>
          <div className="login-visitor-footer">
            <button
              type="button"
              className="visitor-link"
              onClick={() => navigate("/visitor")}
            >
              Accéder en tant que visiteur
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="login-page register-page">
      <section className="login-card register-card">

        <header className="login-header">
          <div className="login-illustration">
            <img
              src="/images/quartier.jpg"
              alt="Vue de notre quartier"
            />
          </div>

          <div className="login-brand">
            <Brand />
            <p>Rejoignez les habitants de votre quartier</p>
          </div>
        </header>

        <div className="login-content register-content">
          <h2>Créer un compte</h2>

          <p className="login-description">
            Inscrivez-vous pour rejoindre votre quartier.
          </p>

          <form onSubmit={handleSubmit}>

            {/* Photo de profil */}
            <div className="register-photo-section">
              <div className="register-photo-preview">
                {photoPreview ? (
                  <img src={photoPreview} alt="Photo de profil" />
                ) : (
                  <svg viewBox="0 0 100 100" className="default-avatar">
                    <circle cx="50" cy="50" r="50" fill="#dbeafe" />
                    <circle cx="50" cy="37" r="17" fill="#60a5fa" />
                    <path
                      d="M18 88c3-19 16-29 32-29s29 10 32 29"
                      fill="#60a5fa"
                    />
                  </svg>
                )}
              </div>

              <label htmlFor="profilePhoto">
                Choisir une photo de profil
              </label>

              <input
                id="profilePhoto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                hidden
              />

              <small>Photo facultative (5 Mo maximum)</small>
            </div>

            {/* Nom */}
            <div className="login-field">
              <label htmlFor="register-name">Nom</label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Votre nom"
                autoComplete="family-name"
                required
              />
            </div>

            {/* Prénom */}
            <div className="login-field">
              <label htmlFor="register-firstname">Prénom</label>
              <input
                id="register-firstname"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Votre prénom"
                autoComplete="given-name"
                required
              />
            </div>

            {/* Email */}
            <div className="login-field">
              <label htmlFor="register-email">Adresse e-mail</label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@email.com"
                autoComplete="email"
                required
              />
            </div>

            {/* Téléphone */}
            <div className="login-field">
              <label htmlFor="register-phone">Téléphone</label>
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex : 0550 00 00 00"
                autoComplete="tel"
                required
              />
            </div>

            {/* Mot de passe */}
            <div className="login-field">
              <label htmlFor="register-password">Mot de passe</label>

              <div className="password-wrapper">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Créer un mot de passe"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>

            {/* Règles du mot de passe */}
            <div className="password-rules">
              <span className={passwordRules.length ? "rule-ok" : ""}>
                ✓ 8 caractères minimum
              </span>

              <span className={passwordRules.upper ? "rule-ok" : ""}>
                ✓ Une majuscule
              </span>

              <span className={passwordRules.lower ? "rule-ok" : ""}>
                ✓ Une minuscule
              </span>

              <span className={passwordRules.number ? "rule-ok" : ""}>
                ✓ Un chiffre
              </span>
            </div>

            {/* Confirmation du mot de passe */}
            <div className="login-field">
              <label htmlFor="register-confirm">
                Confirmer le mot de passe
              </label>

              <div className="password-wrapper">
                <input
                  id="register-confirm"
                  type={showConfirmation ? "text" : "password"}
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  placeholder="Confirmer le mot de passe"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmation(!showConfirmation)
                  }
                >
                  {showConfirmation ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>

            {confirmation && (
              <p
                className={`match-message ${passwordsMatch ? "match-ok" : "match-error"
                  }`}
              >
                {passwordsMatch
                  ? "Les mots de passe correspondent."
                  : "Les mots de passe sont différents."}
              </p>
            )}

            {/* Conditions */}
            <label className="terms-check">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                required
              />

              <span>
                J'accepte les conditions d'utilisation et la politique
                de confidentialité.
              </span>
            </label>

            {formError && (
              <p className="login-message" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={!canSubmit}
            >
              {loading ? "Création du compte..." : "Créer mon compte"}
            </button>
          </form>

          <p className="register-text">
            Déjà un compte ?{" "}
            <button
              type="button"
              className="auth-switch-button"
              onClick={handleBackToLogin}
            >
              Se connecter
            </button>
          </p>
        </div>

        <div className="login-visitor-footer">
          <button
            type="button"
            className="visitor-link"
            onClick={() => navigate("/visitor")}
          >
            Accéder en tant que visiteur
          </button>
        </div>
      </section>
    </main>
  );
}

export default Register;

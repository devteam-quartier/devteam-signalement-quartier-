
import { useMemo, useState } from "react";
import Brand from "../components/Brand";
import "./Register.css";

function maskEmail(email) {
  const [local, domain] = email.split("@");

  if (!local || !domain) return email;

  return `${local.slice(0, 1)}***@${domain}`;
}

function Register({ onLoginClick }) {
  const [name, setName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);
  const [formError, setFormError] = useState("");

  // Vérification des règles du mot de passe
  const passwordRules = useMemo(() => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  }), [password]);

  const passwordStrong = Object.values(passwordRules).every(Boolean);

  const passwordsMatch =
    password.length > 0 && password === confirmation;

  // Vérifier si le formulaire peut être envoyé
  const canSubmit =
    name.trim().length >= 2 &&
    firstName.trim().length >= 2 &&
    email.includes("@") &&
    phone.trim().length >= 8 &&
    passwordStrong &&
    passwordsMatch &&
    acceptedTerms;

  // Sélectionner une photo de profil
  const handlePhotoChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Veuillez sélectionner une image valide.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("La photo ne doit pas dépasser 5 Mo.");
      return;
    }

    setFormError("");
    setProfilePhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // Valider le formulaire
  const handleSubmit = (event) => {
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

    // Le rôle CITOYEN et la date seront définis par le backend
    setVerificationOpen(true);
  };

  // Retourner à la connexion dans la même fenêtre
  const handleBackToLogin = () => {
    setVerificationOpen(false);

    if (onLoginClick) {
      onLoginClick();
    }
  };

  return (
    <main className="login-page register-page">
      <section className="login-card register-card">

        {/* En-tête de l'inscription */}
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

        {/* Contenu du formulaire */}
        <div className="login-content register-content">

          <h2>Créer un compte</h2>

          <p className="login-description">
            Inscrivez-vous pour rejoindre votre quartier.
          </p>

          <form onSubmit={handleSubmit}>

            {/* Photo de profil avec avatar par défaut */}
            <div className="register-photo-section">
              <div className="register-photo-preview">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Photo de profil"
                  />
                ) : (
                  <svg
                    viewBox="0 0 100 100"
                    className="default-avatar"
                  >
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
                accept="image/*"
                onChange={handlePhotoChange}
                hidden
              />

              <small>Photo facultative</small>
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

            {/* Adresse e-mail */}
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

            {/* Vérification de la correspondance */}
            {confirmation && (
              <p
                className={`match-message ${
                  passwordsMatch ? "match-ok" : "match-error"
                }`}
              >
                {passwordsMatch
                  ? "Les mots de passe correspondent."
                  : "Les mots de passe sont différents."}
              </p>
            )}

            {/* Conditions d'utilisation */}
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

            {/* Message d'erreur */}
            {formError && (
              <p className="login-message" role="alert">
                {formError}
              </p>
            )}

            {/* Bouton de création du compte */}
            <button
              type="submit"
              className="login-button"
              disabled={!canSubmit}
            >
              Créer mon compte
            </button>
          </form>

          {/* Retour à la connexion sans changer de page */}
          <p className="register-text">
            Déjà un compte ?{" "}
            <button
              type="button"
              className="auth-switch-button"
              onClick={onLoginClick}
            >
              Se connecter
            </button>
          </p>

        </div>
      </section>

      {/* Fenêtre de confirmation */}
      {verificationOpen && (
        <div className="login-modal-overlay">
          <section className="login-modal-content register-success-modal">

            <h2>Vérifiez votre boîte mail</h2>

            <p>
              Une vérification sera nécessaire pour activer votre compte.
            </p>

            <p className="masked-email">
              {maskEmail(email)}
            </p>

            <p className="modal-small-note">
              L'envoi de l'e-mail sera activé avec le backend.
            </p>

            <button
              type="button"
              className="login-button"
              onClick={() => setVerificationOpen(false)}
            >
              J'ai compris
            </button>

            <button
              type="button"
              className="auth-switch-button"
              onClick={handleBackToLogin}
            >
              Retour à la connexion
            </button>

          </section>
        </div>
      )}
    </main>
  );
}

export default Register;

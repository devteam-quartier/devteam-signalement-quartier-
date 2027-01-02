import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  HeartHandshake,
  MapPin,
  UserRound,
  UsersRound,
} from "lucide-react";
import "./WelcomeFlow.css";

const onboardingSlides = [
  {
    icon: MapPin,
    eyebrow: "Votre quartier, autrement",
    title: "Ensemble, prenons soin de notre quartier.",
    description:
      "Repérez les problèmes près de chez vous et faites entendre votre voix.",
    accent: "Un quartier plus agréable commence avec vous.",
  },
  {
    icon: ClipboardCheck,
    eyebrow: "Un suivi en toute clarté",
    title: "Chaque signalement compte.",
    description:
      "Suivez les interventions, de leur déclaration jusqu’à leur résolution.",
    accent: "Restez informé à chaque étape.",
  },
  {
    icon: HeartHandshake,
    eyebrow: "Une communauté qui agit",
    title: "De petites actions, un vrai changement.",
    description:
      "Habitants et équipes locales avancent ensemble pour améliorer le quotidien.",
    accent: "Votre participation fait la différence.",
  },
];

const onboardingStorageKey = "chouf-probleme-onboarding-complete";

function WelcomeFlow({ replay = false }) {
  const navigate = useNavigate();
  const [screen, setScreen] = useState(() =>
    !replay && localStorage.getItem(onboardingStorageKey) === "true"
      ? "done"
      : "splash"
  );
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (screen === "done" && !replay) {
      navigate("/visitor", { replace: true });
      return undefined;
    }

    if (screen !== "splash") return undefined;

    const timer = window.setTimeout(() => setScreen("onboarding"), 1400);
    return () => window.clearTimeout(timer);
  }, [navigate, replay, screen]);

  const finishOnboarding = (destination) => {
    localStorage.setItem(onboardingStorageKey, "true");
    navigate(destination, { replace: true });
  };

  const goToNextSlide = () => {
    if (activeSlide === onboardingSlides.length - 1) {
      setScreen("choice");
      return;
    }

    setActiveSlide((current) => current + 1);
  };

  if (screen === "done") return null;

  if (screen === "splash") {
    return (
      <main className="welcome-flow welcome-splash">
        <div className="welcome-splash-content">
          <div className="welcome-splash-mark">
            <MapPin size={34} strokeWidth={2.2} />
          </div>
          <p className="welcome-wordmark">
            Chouf <span>problème</span>
          </p>
          <p className="welcome-splash-tagline">Votre quartier, votre voix.</p>
          <div className="welcome-loading" aria-label="Chargement">
            <span />
          </div>
        </div>
      </main>
    );
  }

  if (screen === "choice") {
    return (
      <main className="welcome-flow">
        <div className="welcome-layout welcome-choice-layout">
          <div className="welcome-artwork">
            <img src="/images/quartier.jpg" alt="Un quartier verdoyant" />
            <div className="welcome-artwork-shade" />
            <div className="welcome-brand">
              <span className="welcome-brand-icon">
                <MapPin size={20} />
              </span>
              <span>Chouf problème</span>
            </div>
            <div className="welcome-artwork-caption">
              <span className="welcome-artwork-kicker">Bienvenue chez vous</span>
              <p>Un quartier plus vivant se construit ensemble.</p>
            </div>
            <div className="welcome-community-badge">
              <UsersRound size={17} />
              <span>Votre communauté vous attend</span>
            </div>
          </div>

          <section className="welcome-panel welcome-choice-panel">
            <span className="welcome-step-label">C’est parti</span>
            <h1>Comment souhaitez-vous continuer ?</h1>
            <p className="welcome-choice-intro">
              Explorez librement ou connectez-vous pour participer à la vie de
              votre quartier.
            </p>

            <div className="welcome-choice-actions">
              <button
                type="button"
                className="welcome-primary-action"
                onClick={() => finishOnboarding("/visitor")}
              >
                <UsersRound size={19} />
                <span>
                  <strong>Continuer en visiteur</strong>
                  <small>Découvrir la carte et les signalements</small>
                </span>
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="welcome-secondary-action"
                onClick={() => finishOnboarding("/login")}
              >
                <UserRound size={19} />
                Se connecter
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="welcome-register-action"
                onClick={() => finishOnboarding("/register")}
              >
                Créer un compte
              </button>
            </div>
            <p className="welcome-privacy-note">
              <Check size={14} /> Vous pourrez changer d’avis à tout moment.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const slide = onboardingSlides[activeSlide];
  const SlideIcon = slide.icon;

  return (
    <main className="welcome-flow">
      <div className="welcome-layout">
        <div className="welcome-artwork">
          <img src="/images/quartier.jpg" alt="Un quartier verdoyant" />
          <div className="welcome-artwork-shade" />
          <div className="welcome-brand">
            <span className="welcome-brand-icon">
              <MapPin size={20} />
            </span>
            <span>Chouf problème</span>
          </div>
          <div className="welcome-artwork-caption">
            <span className="welcome-artwork-kicker">Mon quartier, mon engagement</span>
            <p>Ensemble, faisons bouger les choses.</p>
          </div>
          <div className="welcome-floating-icon">
            <SlideIcon size={22} />
          </div>
        </div>

        <section className="welcome-panel">
          <div className="welcome-panel-top">
            <span className="welcome-step-label">
              POUR UN QUARTIER QUI NOUS RESSEMBLE
            </span>
            <button
              type="button"
              className="welcome-skip-button"
              onClick={() => setScreen("choice")}
            >
              Passer
            </button>
          </div>

          <div className="welcome-slide-content" key={activeSlide}>
            <span className="welcome-slide-icon">
              <SlideIcon size={23} strokeWidth={1.9} />
            </span>
            <p className="welcome-eyebrow">{slide.eyebrow}</p>
            <h1>{slide.title}</h1>
            <p className="welcome-description">{slide.description}</p>
            <p className="welcome-accent">{slide.accent}</p>
          </div>

          <div className="welcome-panel-bottom">
            <div className="welcome-pagination" aria-label={`Étape ${activeSlide + 1} sur ${onboardingSlides.length}`}>
              {onboardingSlides.map((item, index) => (
                <span
                  key={item.eyebrow}
                  className={index === activeSlide ? "active" : ""}
                  aria-current={index === activeSlide ? "step" : undefined}
                />
              ))}
            </div>
            <div className="welcome-navigation">
              {activeSlide > 0 && (
                <button
                  type="button"
                  className="welcome-back-button"
                  onClick={() => setActiveSlide((current) => current - 1)}
                  aria-label="Étape précédente"
                >
                  <ArrowLeft size={19} />
                </button>
              )}
              <button
                type="button"
                className="welcome-next-button"
                onClick={goToNextSlide}
              >
                {activeSlide === onboardingSlides.length - 1
                  ? "Continuer"
                  : "Suivant"}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default WelcomeFlow;

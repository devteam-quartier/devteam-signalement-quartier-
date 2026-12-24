
import { useState } from "react";
import Brand from "../components/Brand";
import NeighborhoodMap from "../components/NeighborhoodMap";
import Login from "./Login";
import Register from "./Register";
import "./Visitor.css";

// Données temporaires des signalements
const reports = [
  {
    id: 1,
    title: "Nid-de-poule rue Didouche Mourad",
    category: "Voirie",
    status: "En cours",
    location: "Centre-ville, El Khroub",
    date: "Il y a 2 h",
    description:
      "Un nid-de-poule important est présent sur la chaussée et représente un problème pour les automobilistes.",
    image: "/images/quartier.jpg",
  },
  {
    id: 2,
    title: "Éclairage public en panne",
    category: "Éclairage",
    status: "Signalé",
    location: "Rue des Écoles, El Khroub",
    date: "Hier",
    description:
      "Plusieurs lampadaires ne fonctionnent plus dans cette rue. Le secteur est mal éclairé pendant la nuit.",
    image: "/images/quartier.jpg",
  },
  {
    id: 3,
    title: "Accumulation de déchets",
    category: "Déchets",
    status: "Pris en charge",
    location: "Quartier Centre, El Khroub",
    date: "Il y a 2 jours",
    description:
      "Des déchets se sont accumulés près des poubelles. Une intervention a été prise en charge.",
    image: "/images/quartier.jpg",
  },
  {
    id: 4,
    title: "Fuite d'eau sur la chaussée",
    category: "Eau",
    status: "Validé",
    location: "Avenue principale, El Khroub",
    date: "Il y a 3 jours",
    description:
      "Une fuite d'eau est constatée sur la chaussée. Le signalement a été validé.",
    image: "/images/quartier.jpg",
  },
  {
    id: 5,
    title: "Trottoir endommagé",
    category: "Voirie",
    status: "Résolu",
    location: "Rue des Jardins, El Khroub",
    date: "Il y a 4 jours",
    description:
      "Le trottoir a été réparé après l'intervention des services concernés.",
    image: "/images/quartier.jpg",
  },
  {
    id: 6,
    title: "Poubelles débordantes",
    category: "Déchets",
    status: "En cours",
    location: "Quartier résidentiel, El Khroub",
    date: "Il y a 5 jours",
    description:
      "Les poubelles sont pleines et nécessitent une intervention du service de nettoyage.",
    image: "/images/quartier.jpg",
  },
];

// Étapes du traitement d'un signalement
const treatmentSteps = [
  "Signalé",
  "Validé",
  "Pris en charge",
  "En cours",
  "Résolu",
];

function Visitor() {
  // null : aucune fenêtre, "login" : connexion, "register" : inscription
  const [activeModal, setActiveModal] = useState(null);

  const [selectedReport, setSelectedReport] = useState(null);
  const [visibleReports, setVisibleReports] = useState(3);
  const [commentText, setCommentText] = useState("");

  // Données temporaires des commentaires
  const comments = {};

  // Ouvrir la connexion lorsqu'un visiteur veut soutenir
  const handleSupport = () => {
    setActiveModal("login");
  };

  // Ouvrir la connexion lorsqu'un visiteur veut commenter
  const handleComment = (e) => {
    e.preventDefault();
    setActiveModal("login");
  };

  // Fermer la fenêtre de détail
  const closeDetails = () => {
    setSelectedReport(null);
    setCommentText("");
  };

  // Fermer la fenêtre de connexion ou d'inscription
  const closeAuthModal = () => {
    setActiveModal(null);
  };

  return (
    <main className="visitor-page">

      {/* En-tête */}
      <header className="visitor-header">
        <Brand compact />

        <button
          type="button"
          className="visitor-login-button"
          onClick={() => setActiveModal("login")}
        >
          Se connecter
        </button>
      </header>

      {/* Présentation */}
      <section className="visitor-welcome">
        <h1>Découvrez votre quartier !</h1>

        <p>
          Mon Quartier vous permet de découvrir les problèmes
          signalés par les habitants et de suivre l'évolution
          de votre quartier.
        </p>

        <button
          type="button"
          className="visitor-add-button"
          onClick={() => setActiveModal("login")}
        >
          ＋ Ajouter un signalement
        </button>
      </section>

      {/* Carte des signalements */}
      <section className="visitor-section">
        <div className="visitor-section-heading">
          <h2>Les signalements autour de vous</h2>
          <p>Découvrez les problèmes près de votre quartier</p>
        </div>

        <div className="visitor-map-container">
          <NeighborhoodMap small />
        </div>

        <p className="visitor-map-caption">
          ● Centre-ville · Signalements récents
        </p>
      </section>

      {/* Liste des derniers signalements */}
      <section className="visitor-section">
        <div className="visitor-section-heading">
          <h2>Les derniers signalements</h2>
          <p>
            Découvrez les problèmes récemment signalés dans le quartier
          </p>
        </div>

        <div className="visitor-reports-list">
          {reports.slice(0, visibleReports).map((report) => (
            <article
              key={report.id}
              className="visitor-report-card"
              onClick={() => setSelectedReport(report)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedReport(report);
                }
              }}
            >
              <img
                src={report.image}
                alt={report.title}
                className="visitor-report-image"
              />

              <div className="visitor-report-info">
                <span
                  className={`visitor-status status-${report.status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                >
                  {report.status}
                </span>

                <h3>{report.title}</h3>
                <p>{report.location}</p>

                <span className="visitor-report-date">
                  {report.date}
                </span>

                <span className="visitor-report-details-link">
                  Voir le détail →
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Boutons Afficher plus et Afficher moins */}
        <div className="visitor-reports-actions">
          {visibleReports < reports.length && (
            <button
              type="button"
              className="visitor-see-more"
              onClick={() =>
                setVisibleReports((previous) =>
                  Math.min(previous + 3, reports.length)
                )
              }
            >
              Afficher plus
            </button>
          )}

          {visibleReports > 3 && (
            <button
              type="button"
              className="visitor-see-less"
              onClick={() => setVisibleReports(3)}
            >
              Afficher moins
            </button>
          )}
        </div>

        {visibleReports >= reports.length && (
          <p className="visitor-all-reports">
            Tous les signalements sont affichés.
          </p>
        )}
      </section>

      {/* Fenêtre de détail d'un signalement */}
      {selectedReport && (
        <div
          className="report-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div className="report-detail-modal">

            <div className="report-modal-header">
              <h2>Détail du signalement</h2>

              <button
                type="button"
                className="report-modal-close"
                onClick={closeDetails}
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <img
              src={selectedReport.image}
              alt={selectedReport.title}
              className="report-detail-image"
            />

            <div className="report-detail-content">

              <span
                className={`visitor-status status-${selectedReport.status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >
                {selectedReport.status}
              </span>

              <h3 className="report-detail-title">
                {selectedReport.title}
              </h3>

              <p className="report-detail-category">
                Catégorie : {selectedReport.category}
              </p>

              <div className="report-detail-location">
                <strong>Localisation</strong>
                <p>📍 {selectedReport.location}</p>
              </div>

              <div className="report-detail-description">
                <strong>Description</strong>
                <p>{selectedReport.description}</p>
              </div>

              <p className="report-detail-date">
                Publié : {selectedReport.date}
              </p>

              {/* Soutien : connexion obligatoire */}
              <button
                type="button"
                className="report-support-button"
                onClick={handleSupport}
              >
                ♡ Soutenir le signalement
              </button>

              {/* Suivi du traitement */}
              <div className="report-tracking">
                <h3>Suivi du traitement</h3>

                <div className="report-timeline">
                  {treatmentSteps.map((step, index) => {
                    const currentIndex = treatmentSteps.indexOf(
                      selectedReport.status
                    );

                    const completed = index <= currentIndex;

                    return (
                      <div
                        key={step}
                        className={`timeline-step ${
                          completed ? "completed" : ""
                        }`}
                      >
                        <div className="timeline-marker">
                          {completed ? "✓" : index + 1}
                        </div>

                        <span>{step}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Commentaires : connexion obligatoire */}
              <div className="report-comments">
                <h3>Ajouter un commentaire</h3>

                <form onSubmit={handleComment}>
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Connectez-vous pour écrire un commentaire..."
                    rows="3"
                    required
                  />

                  <button
                    type="submit"
                    className="comment-send-button"
                  >
                    Envoyer
                  </button>
                </form>

                <div className="report-comments-list">
                  {(comments[selectedReport.id] || []).map(
                    (comment, index) => (
                      <div className="report-comment" key={index}>
                        <strong>Visiteur</strong>
                        <p>{comment}</p>
                      </div>
                    )
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Une seule fenêtre modale pour la connexion et l'inscription */}
      {activeModal && (
        <div
          className="visitor-login-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeAuthModal();
            }
          }}
        >
          <div className="visitor-login-content">

            <button
              type="button"
              className="visitor-login-close"
              onClick={closeAuthModal}
              aria-label="Fermer"
            >
              ×
            </button>

            {activeModal === "login" ? (
              <Login
                onRegisterClick={() => setActiveModal("register")}
              />
            ) : (
              <Register
                onLoginClick={() => setActiveModal("login")}
              />
            )}

          </div>
        </div>
      )}

    </main>
  );
}

export default Visitor;

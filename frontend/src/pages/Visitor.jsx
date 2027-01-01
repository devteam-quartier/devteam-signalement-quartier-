
import { useEffect, useState } from "react";
import Brand from "../components/Brand";
import NeighborhoodMap from "../components/NeighborhoodMap";
import Login from "./Login";
import Register from "./Register";
import api from "../services/api";
import "./Visitor.css";

const treatmentSteps = [
  "Signalé",
  "Validé",
  "Pris en charge",
  "En cours",
  "Résolu",
];

const statusLabels = {
  SIGNALE: "Signalé",
  VALIDE: "Validé",
  PRIS_EN_CHARGE: "Pris en charge",
  EN_COURS: "En cours",
  RESOLU: "Résolu",
  REJETE: "Rejeté",
};

function getStatusLabel(status) {
  return statusLabels[status] || status || "Non défini";
}

function getStatusClass(status) {
  return getStatusLabel(status)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "-");
}

function formatDate(date) {
  if (!date) return "Date inconnue";

  const createdAt = new Date(date);

  if (Number.isNaN(createdAt.getTime())) {
    return "Date inconnue";
  }

  const difference = Date.now() - createdAt.getTime();

  if (difference < 0) {
    return createdAt.toLocaleDateString("fr-FR");
  }

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours} h`;
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days} jours`;

  return createdAt.toLocaleDateString("fr-FR");
}

function getReportImage(photo) {
  if (!photo || typeof photo !== "string") return null;
  if (photo.startsWith("http")) return photo;
  return photo.startsWith("/") ? photo : `/${photo}`;
}

function getTreatmentIndex(status) {
  const currentStatus = getStatusLabel(status)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return treatmentSteps.findIndex((step) => {
    const normalizedStep = step
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return normalizedStep === currentStatus;
  });
}

function Visitor() {
  const [activeModal, setActiveModal] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  const [reports, setReports] = useState([]);
  const [visibleReports, setVisibleReports] = useState(3);

  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchReports = async () => {
      try {
        setLoadingReports(true);
        setReportsError("");

        const response = await api.get("/signalements/carte");

        if (!active) return;

        setReports(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error(
          "Erreur récupération des signalements :",
          error
        );

        if (active) {
          setReportsError(
            error.response?.data?.message ||
              "Impossible de charger les signalements."
          );
        }
      } finally {
        if (active) setLoadingReports(false);
      }
    };

    fetchReports();

    return () => {
      active = false;
    };
  }, []);

  const closeDetails = () => {
    setSelectedReport(null);
  };

  const closeAuthModal = () => {
    setActiveModal(null);
  };

  const displayedReports = reports.slice(0, visibleReports);

  return (
    <main className="visitor-page">

      {/* EN-TÊTE */}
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

      {/* PRÉSENTATION */}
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
          + Ajouter un signalement
        </button>
      </section>

      {/* CARTE */}
      <section className="visitor-section">
        <div className="visitor-section-heading">
          <h2>Les signalements autour de vous</h2>
          <p>
            Découvrez les problèmes près de votre quartier
          </p>
        </div>

        <div className="visitor-map-container">
          <NeighborhoodMap />
        </div>

        <p className="visitor-map-caption">
          Centre-ville · Signalements récents
        </p>
      </section>

      {/* LISTE ET DÉTAILS */}
      <section className="visitor-section">

        {selectedReport ? (
          <div className="visitor-inline-detail">

            {/* TITRE ET RETOUR */}
            <div className="visitor-inline-detail-header">
              <h2>Détail du signalement</h2>

              <button
                type="button"
                className="visitor-inline-back"
                onClick={closeDetails}
              >
                ← Retour aux signalements
              </button>
            </div>

            {/* PHOTO */}
            {getReportImage(selectedReport.photo) && (
              <img
                src={getReportImage(selectedReport.photo)}
                alt={selectedReport.title || "Photo du signalement"}
                className="visitor-inline-image"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}

            <div className="visitor-inline-content">

              {/* STATUT */}
              <span
                className={`visitor-status status-${getStatusClass(
                  selectedReport.status
                )}`}
              >
                {getStatusLabel(selectedReport.status)}
              </span>

              {/* TITRE */}
              <h3>{selectedReport.title || "Sans titre"}</h3>

              {/* CATÉGORIE */}
              <p>
                <strong>Catégorie :</strong>{" "}
                {selectedReport.category || "Non précisée"}
              </p>

              {/* LOCALISATION */}
              <div>
                <strong>Localisation</strong>

                <p>
                  📍 Latitude :{" "}
                  {selectedReport.latitude ??
                    selectedReport.lat ??
                    "Non précisée"}
                  , Longitude :{" "}
                  {selectedReport.longitude ??
                    selectedReport.lng ??
                    "Non précisée"}
                </p>

                <p>
                  Quartier :{" "}
                  {selectedReport.neighborhood || "Non précisé"}
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <strong>Description</strong>

                <p>
                  {selectedReport.description ||
                    "Aucune description fournie."}
                </p>
              </div>

              {/* DATE DE PUBLICATION */}
              <p>
                <strong>Publié :</strong>{" "}
                {formatDate(selectedReport.createdAt)}
              </p>

              {/* SUIVI DU TRAITEMENT */}
              <div className="visitor-inline-tracking">
                <h3>Suivi du traitement</h3>

                {treatmentSteps.map((step, index) => {
                  const currentIndex = getTreatmentIndex(
                    selectedReport.status
                  );

                  const completed =
                    currentIndex >= 0 && index <= currentIndex;

                  return (
                    <div
                      key={step}
                      className={`visitor-detail-step ${
                        completed ? "completed" : ""
                      }`}
                    >
                      <div className="visitor-detail-marker">
                        {completed ? "✓" : index + 1}
                      </div>

                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        ) : (

          /* LISTE DES SIGNALEMENTS */
          <>
            <div className="visitor-section-heading">
              <h2>Les derniers signalements</h2>

              <p>
                Découvrez les problèmes récemment signalés dans le quartier
              </p>
            </div>

            {loadingReports && (
              <p className="visitor-all-reports">
                Chargement des signalements...
              </p>
            )}

            {!loadingReports && reportsError && (
              <div className="visitor-all-reports">
                <p>{reportsError}</p>

                <button
                  type="button"
                  className="visitor-see-more"
                  onClick={() => window.location.reload()}
                >
                  Réessayer
                </button>
              </div>
            )}

            {!loadingReports &&
              !reportsError &&
              reports.length === 0 && (
                <p className="visitor-all-reports">
                  Aucun signalement disponible pour le moment.
                </p>
              )}

            {!loadingReports &&
              !reportsError &&
              reports.length > 0 && (
                <>
                  <div className="visitor-reports-list">
                    {displayedReports.map((report) => (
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
                        {getReportImage(report.photo) && (
                          <img
                            src={getReportImage(report.photo)}
                            alt={report.title || "Signalement"}
                            className="visitor-report-image"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        )}

                        <div className="visitor-report-info">
                          <span
                            className={`visitor-status status-${getStatusClass(
                              report.status
                            )}`}
                          >
                            {getStatusLabel(report.status)}
                          </span>

                          <h3>{report.title}</h3>

                          <p>
                            {report.address ||
                              report.neighborhood ||
                              "Localisation non précisée"}
                          </p>

                          <span className="visitor-report-date">
                            {formatDate(report.createdAt)}
                          </span>

                          <span className="visitor-report-details-link">
                            Voir le détail →
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>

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
                </>
              )}
          </>
        )}

      </section>

      {/* CONNEXION ET INSCRIPTION */}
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

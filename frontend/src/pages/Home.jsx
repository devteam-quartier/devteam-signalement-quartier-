import { useEffect, useState } from "react";
import CompteurNonLues from "../components/CompteurNonLues";
import { libelle } from "../components/moderation/formats";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Logo from "../components/Logo";
import BottomNavbar from "../components/BottomNavbar";

import "./Home.css";

const REPORTS_PER_PAGE = 3;

function getStatusClass(status = "Signalé") {
  return String(status)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "-")
    .replaceAll("_", "-");
}

function isResolved(status) {
  return String(status || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "_") === "RESOLU";
}

function getReportImage(photo) {
  if (!photo) return null;

  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }

  return photo.startsWith("/") ? photo : `/${photo}`;
}

function Home() {
  const navigate = useNavigate();

  const [allReports, setAllReports] = useState([]);
  const [myReports, setMyReports] = useState([]);
  const [visibleCount, setVisibleCount] = useState(REPORTS_PER_PAGE);
  const [loadingAll, setLoadingAll] = useState(true);
  const [errorAll, setErrorAll] = useState("");

  const [tick, setTick] = useState(0);

  // Actualise l'accueil : un signalement validé apparaît sans recharger la page
  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadReports = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await api.get("/signalements/carte");

        if (!cancelled) {
          setAllReports(
            Array.isArray(response.data) ? response.data : []
          );
          setErrorAll("");
        }
      } catch (error) {
        console.error("Erreur de chargement des signalements publics :", error);

        if (!cancelled) {
          setErrorAll("Impossible de charger les signalements du quartier.");
        }
      } finally {
        if (!cancelled) {
          setLoadingAll(false);
        }
      }

      try {
        const response = await api.get(
          "/signalements/mes-signalements",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!cancelled) {
          setMyReports(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error("Erreur de chargement de mes signalements :", error);

        if (error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");

          if (!cancelled) {
            navigate("/login", { replace: true });
          }
        }
      }
    };

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [navigate, tick]);

  const resolvedReports = myReports.filter((report) =>
    isResolved(report.status)
  ).length;

  const visibleReports = allReports.slice(0, visibleCount);

  const handleShowMore = () => {
    setVisibleCount((previous) =>
      Math.min(previous + REPORTS_PER_PAGE, allReports.length)
    );
  };

  const handleShowLess = () => {
    setVisibleCount(REPORTS_PER_PAGE);
  };

  const allReportsVisible = visibleCount >= allReports.length;

  return (
    <div className="home-phone-preview">
      <div className="home-phone-screen">

        <div className="home-status-bar">
          <span>14:37</span>
          <span>Wi-Fi 87%</span>
        </div>

        <div className="home-page">

          <header className="home-header">
            <Logo />

            <Link
              to="/notifications"
              className="home-notification-button"
              aria-label="Notifications"
              title="Notifications"
            >
              🔔
              <CompteurNonLues chemin="/notifications" />
            </Link>
          </header>

          <main className="home-content">

            <section className="home-welcome">
              <p className="home-eyebrow">BIENVENUE</p>

              <h1>Votre quartier, votre priorité.</h1>

              <p>
                Signalez les problèmes près de chez vous et
                suivez leur évolution.
              </p>

              <Link to="/create-report" className="home-create-button">
                <span className="home-create-icon">＋</span>

                <span>
                  <strong>Signaler un problème</strong>
                  <small>
                    Agissons ensemble pour notre quartier
                  </small>
                </span>

                <span className="home-button-arrow">›</span>
              </Link>
            </section>

            <section className="home-section">
              <div className="home-section-heading">
                <h2>Mon activité</h2>
              </div>

              <div className="home-statistics">
                <article className="home-stat-card">
                  <div className="home-stat-icon">📋</div>
                  <strong>{myReports.length}</strong>
                  <span>Mes signalements</span>
                </article>

                <article className="home-stat-card">
                  <div className="home-stat-icon home-stat-icon-green">
                    ✓
                  </div>
                  <strong>{resolvedReports}</strong>
                  <span>Mes signalements résolus</span>
                </article>
              </div>
            </section>

            <section className="home-section">
              <div className="home-section-heading">
                <div>
                  <h2>Autour de vous</h2>
                  <p>Explorez les signalements du quartier</p>
                </div>
              </div>

              <div className="home-map-card">
                <div className="home-map-decoration">
                  <span className="home-map-pin pin-one">📍</span>
                  <span className="home-map-pin pin-two">📍</span>
                  <span className="home-map-pin pin-three">📍</span>

                  <div className="home-map-circle">
                    <span>⌖</span>
                  </div>
                </div>

                <div className="home-map-text">
                  <h3>Découvrez votre quartier</h3>

                  <p>
                    Consultez les problèmes signalés autour de vous.
                  </p>

                  <Link to="/map" className="home-map-button">
                    Voir la carte <span>→</span>
                  </Link>
                </div>
              </div>
            </section>

            <section className="home-section home-reports-section">
              <div className="home-section-heading">
                <h2>Les signalements</h2>
              </div>

              {loadingAll ? (
                <div className="home-empty-state">
                  <p>Chargement des signalements...</p>
                </div>
              ) : errorAll ? (
                <div className="home-empty-state">
                  <p>{errorAll}</p>
                </div>
              ) : allReports.length === 0 ? (
                <div className="home-empty-state">
                  <span className="home-empty-icon">📄</span>
                  <h3>Aucun signalement</h3>
                  <p>
                    Aucun signalement n'est disponible pour le moment.
                  </p>
                </div>
              ) : (
                <>
                  <div className="home-reports-list">
                    {visibleReports.map((report) => {
                      const image = getReportImage(report.photo);

                      return (
                        <Link
                          to={`/reports/${report.id}`}
                          state={{ from: "/home" }}
                          className="home-report-card"
                          key={report.id}
                        >
                          {image && (
                            <div className="home-report-image">
                              <img
                                src={image}
                                alt={report.title || "Photo du signalement"}
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            </div>
                          )}

                          <div className="home-report-info">
                            <span
                              className={`home-report-status status-${getStatusClass(
                                report.status
                              )}`}
                            >
                              {libelle(report.status) || "Signalé"}
                            </span>

                            <h3>
                              {report.title || "Signalement sans titre"}
                            </h3>

                            <p className="home-report-address">
                              📍{" "}
                              {report.address ||
                                report.neighborhood ||
                                "Localisation non précisée"}
                            </p>

                            <span className="home-report-date">
                              {report.createdAt
                                ? new Date(report.createdAt).toLocaleDateString(
                                    "fr-FR"
                                  )
                                : ""}
                            </span>
                          </div>

                          <span className="home-report-chevron">›</span>
                        </Link>
                      );
                    })}
                  </div>

                  {allReports.length > REPORTS_PER_PAGE && (
                    <button
                      type="button"
                      className="home-show-more-button"
                      onClick={
                        allReportsVisible
                          ? handleShowLess
                          : handleShowMore
                      }
                    >
                      {allReportsVisible
                        ? "Afficher moins"
                        : "Afficher plus"}
                    </button>
                  )}
                </>
              )}
            </section>

          </main>

          <BottomNavbar />
        </div>
      </div>
    </div>
  );
}

export default Home;
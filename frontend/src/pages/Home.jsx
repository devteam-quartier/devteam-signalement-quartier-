
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";

import "./Home.css";

function getStatusClass(status = "Signalé") {
  return status
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "-");
}
  
function Home() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    try {
      const savedReports = JSON.parse(
        localStorage.getItem("monQuartierReports") || "[]"
      );

      setReports(Array.isArray(savedReports) ? savedReports : []);
    } catch (error) {
      console.error("Erreur de lecture des signalements :", error);
      setReports([]);
    }
  }, []);

  const resolvedReports = reports.filter(
    (report) =>
      report.status?.toLowerCase() === "résolu" ||
      report.status?.toLowerCase() === "resolu"
  ).length;

  const recentReports = reports.slice(0, 3);

  return (
    <div className="home-phone-preview">
      <div className="home-phone-screen">
        {/* Barre de statut du téléphone */}
        <div className="home-status-bar">
          <span>14:37</span>
          <span>Wi-Fi　87%</span>
        </div>

        <div className="home-page">
          {/* En-tête */}
          <header className="home-header">
            <Logo />

            <Link
  to="/notifications"
  className="home-notification-button"
  aria-label="Notifications"
  title="Notifications"
>
  🔔
</Link>
          </header>

          {/* Contenu défilant */}
          <main className="home-content">
            {/* Présentation */}
            <section className="home-welcome">
              <p className="home-eyebrow">BIENVENUE</p>

              <h1>Votre quartier, votre priorité.</h1>

              <p>
                Signalez les problèmes près de chez vous et
                suivez leur évolution.
              </p>
                  <Link to="/dashboard" className="home-dashboard-link">
  <span>📊</span>
  Consulter mon tableau de bord
  <span>›</span>
</Link>
              <Link
                to="/create-report"
                className="home-create-button"
              >
                <span className="home-create-icon">＋</span>

                <span>
                  <strong>Signaler un problème</strong>
                  <small>Agissons ensemble pour notre quartier</small>
                </span>

                <span className="home-button-arrow">›</span>
              </Link>
            </section>

            {/* Statistiques */}
            <section className="home-section">
              <div className="home-section-heading">
                <h2>Mon activité</h2>
              </div>

              <div className="home-statistics">
                <article className="home-stat-card">
                  <div className="home-stat-icon">📋</div>
                  <strong>{reports.length}</strong>
                  <span>Signalements</span>
                </article>

                <article className="home-stat-card">
                  <div className="home-stat-icon home-stat-icon-green">
                    ✓
                  </div>
                  <strong>{resolvedReports}</strong>
                  <span>Résolus</span>
                </article>
              </div>
            </section>

            {/* Carte */}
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

            {/* Mes signalements */}
            <section className="home-section home-reports-section">
              <div className="home-section-heading">
                <h2>Mes signalements</h2>

                <Link to="/my-reports">
                  Voir tout
                </Link>
              </div>

              {reports.length === 0 ? (
                <div className="home-empty-state">
                  <span className="home-empty-icon">📄</span>
                  <h3>Aucun signalement</h3>
                  <p>
                    Vos signalements apparaîtront ici après
                    leur création.
                  </p>

                  <Link to="/create-report">
                    Créer mon premier signalement
                  </Link>
                </div>
              ) : (
                <div className="home-reports-list">
                  {recentReports.map((report) => (
                    <Link
                      to={`/reports/${report.id}`}
                      className="home-report-card"
                      key={report.id}
                    >
                      <div className="home-report-image">
                        {report.photo ? (
                          <img
                            src={report.photo}
                            alt={report.title || "Photo du signalement"}
                          />
                        ) : (
                          <span>📷</span>
                        )}
                      </div>

                      <div className="home-report-info">
                        <span
                          className={`home-report-status status-${getStatusClass(
                            report.status
                          )}`}
                        >
                          {report.status || "Signalé"}
                        </span>

                        <h3>{report.title || "Signalement sans titre"}</h3>

                        <p className="home-report-address">
                          📍 {report.address || "Localisation non précisée"}
                        </p>

                        <span className="home-report-date">
                          {report.createdAt || ""}
                        </span>
                      </div>

                      <span className="home-report-chevron">›</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </main>

          {/* Navigation mobile */}
          <nav className="home-mobile-navigation">
            <Link to="/" className="home-nav-item active">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link to="/map" className="home-nav-item">
              <span>◎</span>
              <small>Carte</small>
            </Link>

            <Link
              to="/create-report"
              className="home-nav-item home-nav-report"
            >
              <span className="home-nav-create">＋</span>
              <small>Signaler</small>
            </Link>

            <Link to="/my-reports" className="home-nav-item">
              <span>▤</span>
              <small>Mes rapports</small>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Home;


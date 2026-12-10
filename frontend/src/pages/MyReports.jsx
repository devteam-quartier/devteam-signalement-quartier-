
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./MyReports.css";
import Logo from "../components/Logo";


const STORAGE_KEY = "monQuartierReports";

function MyReports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    try {
      const storedReports = localStorage.getItem(STORAGE_KEY);
      const parsedReports = JSON.parse(storedReports || "[]");

      if (Array.isArray(parsedReports)) {
        setReports(parsedReports);
      }
    } catch (error) {
      console.error("Erreur de lecture des signalements :", error);
    }
  }, []);

  return (
    <div className="my-reports-phone-preview">
      <div className="my-reports-phone-screen">

        {/* Barre de statut du téléphone */}
        <div className="my-reports-status-bar">
          <span>14:37</span>
          <span>● ▮▮ Wi-Fi 87%</span>
        </div>

        <div className="my-reports-page">

          {/* En-tête */}
          <header className="my-reports-header">
            <Link to="/" className="my-reports-back">
              ← Accueil
            </Link>

            <h1>Mes signalements</h1>

            <p>
              Retrouvez ici les problèmes que vous avez
              signalés dans votre quartier.
            </p>
          </header>

          {/* Contenu défilant */}
          <main className="my-reports-content">
            {reports.length === 0 ? (
              <div className="empty-reports">
                <div className="empty-reports-icon">📍</div>

                <h2>Aucun signalement</h2>

                <p>
                  Vous n'avez pas encore signalé de problème
                  dans votre quartier.
                </p>

                <Link
                  to="/create-report"
                  className="new-report-button"
                >
                  + Signaler un problème
                </Link>
              </div>
            ) : (
              <div className="my-reports-list">
                {reports.map((report) => (
                  <Link
                    to={`/reports/${report.id}`}
                    className="report-card-link"
                    key={report.id}
                  >
                    <article className="report-card">

                      {report.photo ? (
                        <img
                          src={report.photo}
                          alt="Photo du problème"
                          className="report-card-image"
                        />
                      ) : (
                        <div className="report-card-placeholder">
                          📍
                        </div>
                      )}

                      <div className="report-card-content">

                        <span className="report-category">
                          {(report.category || "AUTRE")
                            .replaceAll("_", " ")}
                        </span>

                        <h2>{report.title || "Signalement"}</h2>

                        <p className="report-card-description">
                          {report.description ||
                            "Aucune description disponible."}
                        </p>

                        <div className="report-card-location">
                          📍 {report.address ||
                            "Localisation non précisée"}
                        </div>

                        <div className="report-card-footer">
                          <span className="report-card-status">
                            {report.status || "Signalé"}
                          </span>

                          <small>
                            {report.createdAt || "Date inconnue"}
                          </small>
                        </div>

                        <div className="report-card-details-link">
                          Voir les détails
                          <span>→</span>
                        </div>

                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/create-report"
              className="my-reports-add-button"
            >
              + Nouveau signalement
            </Link>
          </main>

          {/* Navigation inférieure */}
          <nav className="my-reports-bottom-nav">
            <Link to="/" className="my-reports-nav-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link
              to="/create-report"
              className="my-reports-nav-item"
            >
              <span>＋</span>
              <small>Signaler</small>
            </Link>

            <Link
              to="/my-reports"
              className="my-reports-nav-item active"
            >
              <span>▤</span>
              <small>Mes signalements</small>
            </Link>
          </nav>

        </div>
      </div>
    </div>
  );
}

export default MyReports;

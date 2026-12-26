import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MyReports.css";
import BottomNavbar from "../components/BottomNavbar";

function formatDate(date) {
  if (!date) return "Date inconnue";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date inconnue";
  }

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatStatus(status) {
  const statuses = {
    SIGNALE: "Signalé",
    VALIDE: "Validé",
    PRIS_EN_CHARGE: "Pris en charge",
    EN_COURS: "En cours",
    RESOLU: "Résolu",
    REJETE: "Rejeté",
  };

  const normalized = String(status || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "_");

  return statuses[normalized] || status || "Statut inconnu";
}

function getReportImage(photo) {
  if (!photo) return null;

  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }

  return photo.startsWith("/") ? photo : `/${photo}`;
}

function MyReports() {
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadReports = async () => {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await api.get(
          "/signalements/mes-signalements",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!cancelled) {
          setReports(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error("Erreur de récupération de mes signalements :", error);

        if (error.response?.status === 401) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");

          if (!cancelled) {
            navigate("/login", { replace: true });
          }

          return;
        }

        if (!cancelled) {
          setErrorMessage(
            error.response?.data?.message ||
              "Impossible de charger vos signalements."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="my-reports-phone-preview">
      <div className="my-reports-phone-screen">

        <div className="my-reports-status-bar">
          <span>14:37</span>
          <span>Wi-Fi 87%</span>
        </div>

        <div className="my-reports-page">

          <header className="my-reports-header">
            <Link to="/home" className="my-reports-back">
              ← Retour à l'accueil
            </Link>

            <h1>Mes signalements</h1>

            <p>
              Retrouvez les problèmes que vous avez signalés
              et suivez leur évolution.
            </p>
          </header>

          <main className="my-reports-content">

            {loading ? (
              <div className="empty-reports">
                <p>Chargement de vos signalements...</p>
              </div>
            ) : errorMessage ? (
              <div className="empty-reports">
                <p>{errorMessage}</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="empty-reports">
                <span className="empty-reports-icon">📄</span>

                <h2>Aucun signalement</h2>

                <p>
                  Vous n'avez pas encore créé de signalement.
                </p>

                <Link
                  to="/create-report"
                  className="new-report-button"
                >
                  Créer mon premier signalement
                </Link>
              </div>
            ) : (
              <>
                <div className="my-reports-list">
                  {reports.map((report) => {
                    const image = getReportImage(report.photo);

                    return (
                      <Link
                        to={`/reports/${report.id}`}
                        state={{ from: "/my-reports" }}
                        className="report-card-link"
                        key={report.id}
                      >
                        <article className="report-card">

                          {image && (
                            <img
                              src={image}
                              alt={report.title || "Photo du signalement"}
                              className="report-card-image"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          )}

                          <div className="report-card-content">

                            {report.category && (
                              <span className="report-category">
                                {report.category}
                              </span>
                            )}

                            <h2>
                              {report.title || "Signalement sans titre"}
                            </h2>

                            {report.description && (
                              <p className="report-card-description">
                                {report.description}
                              </p>
                            )}

                            <div className="report-card-location">
                              📍{" "}
                              {report.address ||
                                report.neighborhood ||
                                "Localisation non précisée"}
                            </div>

                            {report.neighborhood && (
                              <div className="report-card-location">
                                Quartier : {report.neighborhood}
                              </div>
                            )}

                            <div className="report-card-footer">
                              <span className="report-card-status">
                                {formatStatus(report.status)}
                              </span>

                              <small>
                                {formatDate(report.createdAt)}
                              </small>
                            </div>

                            <div className="report-card-details-link">
                              Voir les détails
                              <span>→</span>
                            </div>

                          </div>
                        </article>
                      </Link>
                    );
                  })}
                </div>

                <Link
                  to="/create-report"
                  className="my-reports-add-button"
                >
                  ＋ Signaler un problème
                </Link>
              </>
            )}

          </main>

          <BottomNavbar />

        </div>
      </div>
    </div>
  );
}

export default MyReports;
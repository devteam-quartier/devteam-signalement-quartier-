import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "./Dashboard.css";

function normalize(value = "") {
  return value
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function formatDate(date) {
  if (!date) return "Date non précisée";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusInfo(status = "Signalé") {
  const normalized = normalize(status);

  if (normalized === "resolu") {
    return { label: "Résolu", className: "resolved", icon: "✓" };
  }

  if (normalized === "en cours") {
    return { label: "En cours", className: "progress", icon: "⚙" };
  }

  if (normalized === "pris en charge") {
    return { label: "Pris en charge", className: "taken", icon: "↗" };
  }

  if (normalized === "valide") {
    return { label: "Validé", className: "validated", icon: "✓" };
  }

  if (normalized === "rejete") {
    return { label: "Rejeté", className: "rejected", icon: "!" };
  }

  return { label: status || "Signalé", className: "reported", icon: "•" };
}

const categoryLabels = {
  VOIRIE: "Voirie",
  ECLAIRAGE_PUBLIC: "Éclairage public",
  DECHETS: "Déchets",
  ESPACES_VERTS: "Espaces verts",
  ASSAINISSEMENT: "Assainissement",
  EAU: "Eau",
  SIGNALISATION: "Signalisation",
  MOBILIER_URBAIN: "Mobilier urbain",
  AUTRE: "Autre",
};

const categoryIcons = {
  VOIRIE: "🛣️",
  ECLAIRAGE_PUBLIC: "💡",
  DECHETS: "🗑️",
  ESPACES_VERTS: "🌳",
  ASSAINISSEMENT: "💧",
  EAU: "🚰",
  SIGNALISATION: "🚦",
  MOBILIER_URBAIN: "🪑",
  AUTRE: "📌",
};

function Dashboard() {
  const [reports, setReports] = useState(() => {
    try {
      const savedReports = JSON.parse(
        localStorage.getItem("monQuartierReports") || "[]"
      );

      return Array.isArray(savedReports) ? savedReports : [];
    } catch (error) {
      console.error("Erreur de chargement du dashboard :", error);
      return [];
    }
  });

  const loadReports = useCallback(() => {
    try {
      const savedReports = JSON.parse(
        localStorage.getItem("monQuartierReports") || "[]"
      );

      setReports(Array.isArray(savedReports) ? savedReports : []);
    } catch (error) {
      console.error("Erreur de chargement du dashboard :", error);
      setReports([]);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("focus", loadReports);
    window.addEventListener("storage", loadReports);

    return () => {
      window.removeEventListener("focus", loadReports);
      window.removeEventListener("storage", loadReports);
    };
  }, [loadReports]);

  const statistics = useMemo(() => {
    const total = reports.length;

    const countByStatus = (status) =>
      reports.filter(
        (report) => normalize(report.status || "Signalé") === normalize(status)
      ).length;

    const resolved = countByStatus("Résolu");
    const inProgress =
      countByStatus("En cours") + countByStatus("Pris en charge");
    const pending =
      countByStatus("Signalé") + countByStatus("Validé");
    const rejected = countByStatus("Rejeté");

    return {
      total,
      resolved,
      inProgress,
      pending,
      rejected,
      resolutionRate:
        total > 0 ? Math.round((resolved / total) * 100) : 0,
    };
  }, [reports]);

  const categoryStats = useMemo(() => {
    const counts = {};

    reports.forEach((report) => {
      const category = report.category || "AUTRE";
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([category, count]) => ({
        category,
        count,
        label: categoryLabels[category] || category.replaceAll("_", " "),
        icon: categoryIcons[category] || "📌",
        percentage:
          reports.length > 0
            ? Math.round((count / reports.length) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [reports]);

  const recentReports = useMemo(() => {
    return [...reports]
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 4);
  }, [reports]);

  return (
    <div className="dashboard-phone-preview">
      <div className="dashboard-phone-screen">
        <div className="dashboard-status-bar">
          <span>14:37</span>
          <span>Wi-Fi 87%</span>
        </div>

        <div className="dashboard-page">
          <header className="dashboard-header">
            <Logo />
            <Link
              to="/notifications"
              className="dashboard-notification-button"
              aria-label="Notifications"
            >
              🔔
            </Link>
          </header>

          <main className="dashboard-content">
            <section className="dashboard-welcome">
              <div>
                <span className="dashboard-eyebrow">ESPACE CITOYEN</span>
                <h1>Mon tableau de bord</h1>
                <p>Suivez l'activité de vos signalements.</p>
              </div>
              <div className="dashboard-welcome-icon">📊</div>
            </section>

            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Vue d'ensemble</h2>
                  <p>Résumé de vos signalements</p>
                </div>
                <span className="dashboard-live-label">
                  <i /> Actualisé
                </span>
              </div>

              <div className="dashboard-stats-grid">
                <article className="dashboard-stat-card stat-total">
                  <div className="dashboard-stat-top">
                    <span className="dashboard-stat-icon">📋</span>
                    <span className="dashboard-stat-arrow">↗</span>
                  </div>
                  <strong>{statistics.total}</strong>
                  <span>Total des signalements</span>
                </article>

                <article className="dashboard-stat-card stat-resolved">
                  <div className="dashboard-stat-top">
                    <span className="dashboard-stat-icon">✓</span>
                    <span className="dashboard-stat-arrow">✓</span>
                  </div>
                  <strong>{statistics.resolved}</strong>
                  <span>Résolus</span>
                </article>

                <article className="dashboard-stat-card stat-progress">
                  <div className="dashboard-stat-top">
                    <span className="dashboard-stat-icon">⚙</span>
                    <span className="dashboard-stat-arrow">…</span>
                  </div>
                  <strong>{statistics.inProgress}</strong>
                  <span>En traitement</span>
                </article>

                <article className="dashboard-stat-card stat-pending">
                  <div className="dashboard-stat-top">
                    <span className="dashboard-stat-icon">◷</span>
                    <span className="dashboard-stat-arrow">!</span>
                  </div>
                  <strong>{statistics.pending}</strong>
                  <span>En attente</span>
                </article>
              </div>
            </section>

            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Taux de résolution</h2>
                  <p>Progression de vos signalements</p>
                </div>
              </div>

              <article className="dashboard-resolution-card">
                <div
                  className="dashboard-donut"
                  style={{
                    background: `conic-gradient(#16a36a ${
                      statistics.resolutionRate * 3.6
                    }deg, #e8eef7 0deg)`,
                  }}
                >
                  <div className="dashboard-donut-center">
                    <strong>{statistics.resolutionRate}%</strong>
                    <span>Résolus</span>
                  </div>
                </div>

                <div className="dashboard-resolution-info">
                  <strong>Votre contribution</strong>
                  <p>
                    {statistics.resolved} signalement(s) résolu(s) sur{" "}
                    {statistics.total}.
                  </p>
                  <div className="dashboard-resolution-legend">
                    <span><i className="legend-green" /> Résolus</span>
                    <span><i className="legend-grey" /> Restants</span>
                  </div>
                </div>
              </article>
            </section>

            <section className="dashboard-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Par catégorie</h2>
                  <p>Répartition des problèmes signalés</p>
                </div>
              </div>

              {categoryStats.length === 0 ? (
                <div className="dashboard-empty-small">
                  Les catégories apparaîtront après votre premier signalement.
                </div>
              ) : (
                <div className="dashboard-category-card">
                  {categoryStats.map((item) => (
                    <div className="dashboard-category-row" key={item.category}>
                      <div className="dashboard-category-heading">
                        <span className="dashboard-category-name">
                          <span>{item.icon}</span>
                          {item.label}
                        </span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="dashboard-progress-track">
                        <div
                          className="dashboard-progress-fill"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="dashboard-section dashboard-recent-section">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Activité récente</h2>
                  <p>Vos derniers signalements</p>
                </div>
                <Link to="/my-reports">Voir tout</Link>
              </div>

              {recentReports.length === 0 ? (
                <div className="dashboard-empty">
                  <span>📄</span>
                  <h3>Pas encore d'activité</h3>
                  <p>Créez votre premier signalement pour commencer.</p>
                  <Link to="/create-report">Créer un signalement</Link>
                </div>
              ) : (
                <div className="dashboard-recent-list">
                  {recentReports.map((report) => {
                    const status = getStatusInfo(report.status);

                    return (
                      <Link
                        to={`/reports/${report.id}`}
                        className="dashboard-recent-item"
                        key={report.id}
                      >
                        <div className="dashboard-recent-icon">
                          {categoryIcons[report.category] || "📌"}
                        </div>

                        <div className="dashboard-recent-info">
                          <strong>
                            {report.title || "Signalement sans titre"}
                          </strong>
                          <span>
                            {formatDate(report.updatedAt || report.createdAt)}
                          </span>
                          <small className={`dashboard-status ${status.className}`}>
                            {status.icon} {status.label}
                          </small>
                        </div>

                        <span className="dashboard-recent-arrow">›</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <Link to="/create-report" className="dashboard-create-button">
              <span>＋</span>
              Signaler un nouveau problème
            </Link>
          </main>

          <nav className="dashboard-navigation">
            <Link to="/" className="dashboard-nav-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link to="/map" className="dashboard-nav-item">
              <span>◎</span>
              <small>Carte</small>
            </Link>

            <Link to="/create-report" className="dashboard-nav-item">
              <span className="dashboard-nav-plus">＋</span>
              <small>Signaler</small>
            </Link>

            <Link to="/my-reports" className="dashboard-nav-item">
              <span>▤</span>
              <small>Mes rapports</small>
            </Link>

            <Link to="/dashboard" className="dashboard-nav-item active">
              <span>▦</span>
              <small>Dashboard</small>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
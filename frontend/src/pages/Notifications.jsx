import { useState } from "react";
import { Link } from "react-router-dom";
import "./Notifications.css";

function getNotifications() {
  try {
    const reports = JSON.parse(
      localStorage.getItem("monQuartierReports") || "[]"
    );

    if (!Array.isArray(reports)) return [];

    return reports
      .map((report) => {
        const status = report.status || "Signalé";
        const normalizedStatus = status.toLowerCase();

        let message;

        switch (normalizedStatus) {
          case "validé":
          case "valide":
            message = "Votre signalement a été validé.";
            break;

          case "pris en charge":
            message =
              "Votre signalement a été pris en charge par les services concernés.";
            break;

          case "en cours":
            message =
              "Les services concernés travaillent sur votre signalement.";
            break;

          case "résolu":
          case "resolu":
            message =
              "Bonne nouvelle ! Votre signalement a été résolu.";
            break;

          case "rejeté":
          case "rejete":
            message = "Votre signalement a été rejeté.";
            break;

          default:
            message = "Votre signalement a bien été enregistré.";
        }

        return {
          id: `${report.id}-${status}`,
          reportId: report.id,
          title: report.title || "Signalement sans titre",
          message,
          status,
          date: report.updatedAt || report.createdAt || "",
        };
      })
      .sort((a, b) => b.id.localeCompare(a.id));
  } catch (error) {
    console.error("Erreur de chargement des notifications :", error);
    return [];
  }
}

function getReadNotifications() {
  try {
    const read = JSON.parse(
      localStorage.getItem("monQuartierReadNotifications") || "[]"
    );

    return Array.isArray(read) ? read : [];
  } catch (error) {
    console.error("Erreur de lecture des notifications lues :", error);
    return [];
  }
}

function Notifications() {
  const [notifications] = useState(getNotifications);
  const [readNotifications, setReadNotifications] = useState(
    getReadNotifications
  );

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id)
  ).length;

  const markAsRead = (id) => {
    const updated = [...new Set([...readNotifications, id])];

    setReadNotifications(updated);

    localStorage.setItem(
      "monQuartierReadNotifications",
      JSON.stringify(updated)
    );
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((notification) => notification.id);

    setReadNotifications(allIds);

    localStorage.setItem(
      "monQuartierReadNotifications",
      JSON.stringify(allIds)
    );
  };

  return (
    <div className="notifications-phone-preview">
      <div className="notifications-phone-screen">
        <div className="notifications-status-bar">
          <span>14:37</span>
          <span>Wi-Fi 87%</span>
        </div>

        <div className="notifications-page">
          {/* En-tête */}
          <header className="notifications-header">
            <Link to="/" className="notifications-back">
              ‹
            </Link>

            <div>
              <h1>Notifications</h1>
              <p>Restez informé de votre quartier</p>
            </div>
          </header>

          {/* Résumé */}
          <section className="notifications-summary">
            <div>
              <span className="notifications-summary-icon">🔔</span>
              <div>
                <strong>{unreadCount}</strong>
                <small>Non lues</small>
              </div>
            </div>

            {unreadCount > 0 && (
              <button onClick={markAllAsRead}>
                Tout marquer comme lu
              </button>
            )}
          </section>

          {/* Liste */}
          <main className="notifications-content">
            <div className="notifications-section-title">
              <h2>Récentes</h2>
              <span>{notifications.length} notifications</span>
            </div>

            {notifications.length === 0 ? (
              <div className="notifications-empty">
                <span>🔔</span>
                <h3>Aucune notification</h3>
                <p>
                  Vous recevrez ici les informations concernant
                  vos signalements.
                </p>

                <Link to="/create-report">
                  Créer un signalement
                </Link>
              </div>
            ) : (
              <div className="notifications-list">
                {notifications.map((notification) => {
                  const isRead = readNotifications.includes(
                    notification.id
                  );

                  const isResolved =
                    notification.status.toLowerCase() === "résolu" ||
                    notification.status.toLowerCase() === "resolu";

                  return (
                    <article
                      key={notification.id}
                      className={`notification-card ${
                        isRead
                          ? "notification-read"
                          : "notification-unread"
                      }`}
                    >
                      <div className="notification-icon">
                        {isResolved ? "✓" : "📋"}
                      </div>

                      <div className="notification-details">
                        <div className="notification-top">
                          <span className="notification-label">
                            {notification.status}
                          </span>

                          {!isRead && (
                            <span className="notification-dot"></span>
                          )}
                        </div>

                        <h3>{notification.title}</h3>

                        <p>{notification.message}</p>

                        <span className="notification-date">
                          {notification.date}
                        </span>

                        <div className="notification-actions">
                          <Link
                            to={`/reports/${notification.reportId}`}
                            onClick={() => markAsRead(notification.id)}
                          >
                            Voir le signalement →
                          </Link>

                          {!isRead && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                            >
                              Marquer comme lu
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>

          {/* Navigation */}
          <nav className="notifications-navigation">
            <Link to="/" className="notifications-nav-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link to="/map" className="notifications-nav-item">
              <span>◎</span>
              <small>Carte</small>
            </Link>

            <Link
              to="/create-report"
              className="notifications-nav-item"
            >
              <span>＋</span>
              <small>Signaler</small>
            </Link>

            <Link to="/my-reports" className="notifications-nav-item">
              <span>▤</span>
              <small>Mes rapports</small>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Notifications;
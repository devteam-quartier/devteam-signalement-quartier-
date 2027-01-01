
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Notifications.css";

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionEnCours, setActionEnCours] = useState(null);

  // Charger les notifications du citoyen connecté
  const chargerNotifications = async () => {
    try {
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Erreur de chargement des notifications :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de charger les notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  const [tick, setTick] = useState(0);

  useEffect(() => {
    const minuteur = setInterval(() => setTick((v) => v + 1), 10000);
    return () => clearInterval(minuteur);
  }, []);

  useEffect(() => {
    let actif = true;

    api.get("/notifications")
      .then((response) => {
        if (actif) {
          setNotifications(response.data.notifications || []);
        }
      })
      .catch((err) => {
        console.error("Erreur de chargement des notifications :", err);

        if (actif) {
          setError(
            err.response?.data?.message ||
            "Impossible de charger les notifications."
          );
        }
      })
      .finally(() => {
        if (actif) {
          setLoading(false);
        }
      });

    return () => {
      actif = false;
    };
  }, [tick]);

  const notificationsNonLues = notifications.filter(
    (notification) => !notification.lu
  );

  const notificationsLues = notifications.filter(
    (notification) => notification.lu
  );

  const unreadCount = notificationsNonLues.length;

  // Marquer une notification comme lue
  const markAsRead = async (id) => {
    try {
      setActionEnCours(id);

      await api.patch(`/notifications/${id}/lue`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id_notification === id
            ? { ...notification, lu: true }
            : notification
        )
      );
    } catch (err) {
      console.error("Erreur lors du marquage :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de marquer cette notification comme lue."
      );
    } finally {
      setActionEnCours(null);
    }
  };

  // Marquer toutes les notifications comme lues
  const markAllAsRead = async () => {
    try {
      setActionEnCours("all");

      await api.patch("/notifications/lire-tout");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          lu: true,
        }))
      );
    } catch (err) {
      console.error("Erreur lors du marquage global :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de marquer toutes les notifications comme lues."
      );
    } finally {
      setActionEnCours(null);
    }
  };

  const afficherNotification = (notification) => {
    const isRead = notification.lu;

    return (
      <article
        key={notification.id_notification}
        className={`notification-card ${isRead ? "notification-read" : "notification-unread"
          }`}
      >
        <div className="notification-icon">
          {notification.type_notification?.toLowerCase().includes("résolu")
            ? "✓"
            : "📋"}
        </div>

        <div className="notification-details">
          <div className="notification-top">
            <span className="notification-label">
              {notification.type_notification || "Information"}
            </span>

            {!isRead && (
              <span className="notification-dot"></span>
            )}
          </div>

          <h3>
            {notification.titre_signalement ||
              "Notification concernant votre signalement"}
          </h3>

          <p>{notification.message}</p>

          <span className="notification-date">
            {formatDate(notification.date_envoi)}
          </span>

          <div className="notification-actions">
            {notification.id_signalement && (
              <Link to={`/reports/${notification.id_signalement}`}>
                Voir le signalement →
              </Link>
            )}

            {!isRead && (
              <button
                onClick={() =>
                  markAsRead(notification.id_notification)
                }
                disabled={actionEnCours !== null}
              >
                {actionEnCours === notification.id_notification
                  ? "En cours..."
                  : "Marquer comme lu"}
              </button>
            )}
          </div>
        </div>
      </article>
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
          <header className="notifications-header">
            <Link to="/home" className="notifications-back">
              ‹
            </Link>

            <div>
              <h1>Notifications</h1>
              <p>Restez informé de votre quartier</p>
            </div>
          </header>

          <section className="notifications-summary">
            <div>
              <span className="notifications-summary-icon">🔔</span>
              <div>
                <strong>{unreadCount}</strong>
                <small>Non lues</small>
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                disabled={actionEnCours !== null}
              >
                Tout marquer comme lu
              </button>
            )}
          </section>

          <main className="notifications-content">
            {error && (
              <div className="notifications-empty">
                <p>{error}</p>
                <button onClick={chargerNotifications}>
                  Réessayer
                </button>
              </div>
            )}

            {loading ? (
              <div className="notifications-empty">
                <p>Chargement des notifications...</p>
              </div>
            ) : (
              <>
                <div className="notifications-section-title">
                  <h2>Non lues</h2>
                  <span>{notificationsNonLues.length}</span>
                </div>

                {notificationsNonLues.length === 0 ? (
                  <div className="notifications-empty">
                    <span>🔔</span>
                    <h3>Aucune notification non lue</h3>
                    <p>
                      Vous êtes à jour concernant vos signalements.
                    </p>
                  </div>
                ) : (
                  <div className="notifications-list">
                    {notificationsNonLues.map(afficherNotification)}
                  </div>
                )}

                <div
                  className="notifications-section-title"
                  style={{ marginTop: "22px" }}
                >
                  <h2>Lues</h2>
                  <span>{notificationsLues.length}</span>
                </div>

                {notificationsLues.length === 0 ? (
                  <div className="notifications-empty">
                    <p>Aucune notification lue pour le moment.</p>
                  </div>
                ) : (
                  <div className="notifications-list">
                    {notificationsLues.map(afficherNotification)}
                  </div>
                )}
              </>
            )}
          </main>

          <nav className="notifications-navigation">
            <Link to="/home" className="notifications-nav-item">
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

            <Link to="/profile" className="notifications-nav-item">
              <span>👤</span>
              <small>Profil</small>
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Notifications;

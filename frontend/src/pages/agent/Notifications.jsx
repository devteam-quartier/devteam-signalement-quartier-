
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../AgentDashboard.css";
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

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionEnCours, setActionEnCours] = useState(null);

  // Récupérer les notifications de l'agent connecté
  const chargerNotifications = async () => {
    try {
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Erreur de chargement :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de charger les notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  // Chargement initial et actualisation automatique
  useEffect(() => {
    const premier = setTimeout(chargerNotifications, 0);

    const interval = setInterval(chargerNotifications, 10000);

    return () => (clearInterval(interval), clearTimeout(premier));
  }, []);

  const notificationsNonLues = notifications.filter(
    (n) => !n.lu
  );

  const notificationsLues = notifications.filter(
    (n) => n.lu
  );

  // Marquer une notification comme lue
  const marquerCommeLue = async (id) => {
    try {
      setActionEnCours(id);

      await api.patch(`/notifications/${id}/lue`);

      setNotifications((ancienne) =>
        ancienne.map((n) =>
          n.id_notification === id ? { ...n, lu: true } : n
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de marquer cette notification comme lue."
      );
    } finally {
      setActionEnCours(null);
    }
  };

  // Marquer toutes les notifications comme lues
  const toutMarquerCommeLu = async () => {
    try {
      setActionEnCours("all");

      await api.patch("/notifications/lire-tout");

      setNotifications((ancienne) =>
        ancienne.map((n) => ({ ...n, lu: true }))
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de mettre à jour les notifications."
      );
    } finally {
      setActionEnCours(null);
    }
  };

  const afficherNotification = (notification) => {
    const affectation =
      notification.type_notification === "AFFECTATION_AGENT";

    return (
      <article
        key={notification.id_notification}
        className={`agent-notif-card ${
          notification.lu ? "agent-notif-read" : "agent-notif-unread"
        }`}
      >
        <div className="agent-notif-icon">
          {affectation ? "🔧" : "🔔"}
        </div>

        <div className="agent-notif-details">
          <div className="agent-notif-top">
            <span className="agent-notif-type">
              {affectation ? "Nouvelle affectation" : notification.type_notification}
            </span>

            {!notification.lu && (
              <span className="agent-notif-dot"></span>
            )}
          </div>

          <h3>
            {notification.titre_signalement ||
              "Notification concernant votre activité"}
          </h3>

          <p>{notification.message}</p>

          <small className="agent-notif-date">
            {formatDate(notification.date_envoi)}
          </small>

          <div className="agent-notif-actions">
            {notification.id_signalement && (
              <Link to="/agent-technique">
                Voir mes affectations →
              </Link>
            )}

            {!notification.lu && (
              <button
                type="button"
                onClick={() =>
                  marquerCommeLue(notification.id_notification)
                }
                disabled={actionEnCours !== null}
              >
                {actionEnCours === notification.id_notification
                  ? "En cours..."
                  : "Marquer comme lue"}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="agent-page">
      <div className="agent-screen">

        {/* En-tête */}
        <header className="agent-header">
          <Link to="/agent-technique" className="agent-notif-back">
            ‹
          </Link>

          <div className="agent-notif-heading">
            <h1>Notifications</h1>
            <p>Suivez vos nouvelles affectations</p>
          </div>

          <span className="agent-notif-header-icon">🔔</span>
        </header>

        {/* Contenu défilant */}
        <main className="agent-content agent-notif-content">

          <section className="agent-notif-summary">
            <div className="agent-notif-summary-info">
              <span>🔔</span>
              <div>
                <strong>{notificationsNonLues.length}</strong>
                <small>Notifications non lues</small>
              </div>
            </div>

            {notificationsNonLues.length > 0 && (
              <button
                type="button"
                onClick={toutMarquerCommeLu}
                disabled={actionEnCours !== null}
              >
                Tout marquer comme lu
              </button>
            )}
          </section>

          {error && (
            <div className="agent-error">
              <p>{error}</p>
              <button
                type="button"
                onClick={chargerNotifications}
              >
                Réessayer
              </button>
            </div>
          )}

          {loading ? (
            <div className="agent-empty">
              Chargement des notifications...
            </div>
          ) : (
            <>
              {/* Notifications non lues */}
              <section className="agent-section">
                <div className="agent-section-heading">
                  <h2>Non lues</h2>
                  <span>{notificationsNonLues.length}</span>
                </div>

                {notificationsNonLues.length === 0 ? (
                  <div className="agent-empty">
                    <span className="agent-empty-icon">🔔</span>
                    <h3>Aucune nouvelle notification</h3>
                    <p>Vous êtes à jour concernant vos affectations.</p>
                  </div>
                ) : (
                  <div className="agent-notif-list">
                    {notificationsNonLues.map(afficherNotification)}
                  </div>
                )}
              </section>

              {/* Notifications lues */}
              <section className="agent-section">
                <div className="agent-section-heading">
                  <h2>Notifications lues</h2>
                  <span>{notificationsLues.length}</span>
                </div>

                {notificationsLues.length === 0 ? (
                  <div className="agent-empty">
                    <p>Aucune notification lue pour le moment.</p>
                  </div>
                ) : (
                  <div className="agent-notif-list">
                    {notificationsLues.map(afficherNotification)}
                  </div>
                )}
              </section>
            </>
          )}
        </main>

        {/* Navigation inférieure */}
        <nav className="agent-bottom-nav">
          <Link to="/agent-technique" className="agent-nav-item">
            <span>⌂</span>
            <small>Accueil</small>
          </Link>

          <Link
            to="/agent-technique"
            className="agent-nav-item"
          >
            <span>▤</span>
            <small>Affectations</small>
          </Link>

          <Link
            to="/agent-profil"
            className="agent-nav-item"
          >
            <span>👤</span>
            <small>Profil</small>
          </Link>
        </nav>

      </div>
    </div>
  );
}

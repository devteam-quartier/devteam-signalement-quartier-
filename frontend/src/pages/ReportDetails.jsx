
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import BoutonDenoncer from "../components/BoutonDenoncer";
import "./Visitor.css";
import "./ReportDetails.css";

const treatmentSteps = [
  { value: "SIGNALE", label: "Signalé" },
  { value: "VALIDE", label: "Validé" },
  { value: "PRIS_EN_CHARGE", label: "Pris en charge" },
  { value: "EN_COURS", label: "En cours" },
  { value: "RESOLU", label: "Résolu" }
];

function formatStatus(status) {
  const found = treatmentSteps.find((step) => step.value === status);
  return found?.label || status || "Statut inconnu";
}

function formatDate(date) {
  if (!date) return "Date inconnue";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date inconnue";
  }

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function formatDateTime(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function ReportDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Page depuis laquelle le détail a été ouvert
  const returnTo =
    location.state?.from ||
    "/my-reports";

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSending, setCommentSending] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");

  const [supportCount, setSupportCount] = useState(0);
  const [supported, setSupported] = useState(false);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState("");

  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("token")}`
    }
  });

  useEffect(() => {
    let cancelled = false;

    async function loadReport() {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await api.get(
          `/signalements/${id}`,
          getHeaders()
        );

        if (cancelled) return;

        setReport(response.data);
        setCommentsLoading(true);

        const [commentsResult, supportResult] = await Promise.allSettled([
          api.get(`/signalements/${id}/commentaires`, getHeaders()),
          api.get(`/signalements/${id}/soutien`, getHeaders())
        ]);

        if (cancelled) return;

        if (commentsResult.status === "fulfilled") {
          setComments(
            Array.isArray(commentsResult.value.data)
              ? commentsResult.value.data
              : []
          );
        } else {
          setCommentError("Impossible de charger les commentaires.");
        }

        if (supportResult.status === "fulfilled") {
          setSupportCount(supportResult.value.data.nombre || 0);
          setSupported(supportResult.value.data.soutenu === true);
        } else {
          setSupportError("Impossible de charger les soutiens.");
        }

      } catch (error) {
        if (cancelled) return;

        if (error.response?.status === 401) {
          sessionStorage.removeItem("token");
          //sessionStorage.removeItem("utilisateur");
          sessionStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        setErrorMessage(
          error.response?.data?.message ||
          "Impossible de charger ce signalement."
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
          setCommentsLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  // Fermer et revenir à la page d'origine
  const closeDetails = () => {
    navigate(returnTo, { replace: true });
  };

  const handleSupport = async () => {
    if (supportLoading) return;

    setSupportLoading(true);
    setSupportError("");

    try {
      const response = await api.post(
        `/signalements/${id}/soutien`,
        {},
        getHeaders()
      );

      setSupported(response.data.soutenu === true);
      setSupportCount(response.data.nombre || 0);
    } catch (error) {
      setSupportError(
        error.response?.data?.message ||
        "Impossible de modifier votre soutien."
      );
    } finally {
      setSupportLoading(false);
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    const contenu = commentText.trim();

    if (!contenu || commentSending) return;

    setCommentSending(true);
    setCommentError("");
    setCommentSuccess("");

    try {
      const response = await api.post(
        `/signalements/${id}/commentaires`,
        { contenu },
        getHeaders()
      );

      if (response.data.commentaire) {
        setComments((previous) => [
          ...previous,
          response.data.commentaire
        ]);
      }

      setCommentText("");
      setCommentSuccess("Votre commentaire a été publié.");
    } catch (error) {
      setCommentError(
        error.response?.data?.message ||
        "Impossible d'envoyer votre commentaire."
      );
    } finally {
      setCommentSending(false);
    }
  };

  const currentIndex = report
    ? treatmentSteps.findIndex(
        (step) => step.value === report.status
      )
    : -1;

  const statusLabel = report
    ? formatStatus(report.status)
    : "";

  const statusClass = report
    ? `status-${statusLabel.toLowerCase().replaceAll(" ", "-")}`
    : "";

  return (
    <main className="visitor-page report-details-page">
      <div
        className="report-modal-overlay"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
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

          {loading ? (
            <div className="report-detail-content">
              <p>Chargement du signalement...</p>
            </div>
          ) : !report ? (
            <div className="report-detail-content">
              <h3>Signalement introuvable</h3>
              <p>
                {errorMessage ||
                  "Ce signalement n'existe pas ou a été supprimé."}
              </p>
            </div>
          ) : (
            <>
              {/* Galerie des photos du signalement */}
              <div className="report-detail-photos">

                {/* Photo initiale */}
                {report.photo && (
                  <div className="report-photo-section">
                    <h3>Avant intervention</h3>

                    <img
                      src={report.photo}
                      alt="Photo initiale du signalement"
                      className="report-detail-image"
                    />
                  </div>
                )}

                {/* Photos ajoutées par l'agent */}
                <div className="report-photo-section">
                  <h3>Après intervention</h3>

                  {Array.isArray(report.photosIntervention) &&
                  report.photosIntervention.length > 0 ? (
                    <div className="intervention-photos-gallery">
                      {report.photosIntervention.map((photo, index) => (
                        <img
                          key={`${photo}-${index}`}
                          src={photo}
                          alt={`Photo après intervention ${index + 1}`}
                          className="report-detail-image"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="no-intervention-photo">
                      Aucune photo d'intervention disponible pour le moment.
                    </p>
                  )}
                </div>

              </div>

              <div className="report-detail-content">

                <span className={`visitor-status ${statusClass}`}>
                  {statusLabel}
                </span>

                <h3 className="report-detail-title">
                  {report.title}
                </h3>

                <p className="report-detail-category">
                  Catégorie : {report.category || "Non précisée"}
                </p>

                <div className="report-detail-location">
                  <strong>Localisation</strong>
                  <p>
                    📍 {report.address || "Localisation non précisée"}
                  </p>

                  {report.neighborhood && (
                    <p>Quartier : {report.neighborhood}</p>
                  )}
                </div>

                <div className="report-detail-description">
                  <strong>Description</strong>
                  <p>
                    {report.description ||
                      "Aucune description fournie."}
                  </p>
                </div>

                <p className="report-detail-date">
                  Publié : {formatDate(report.createdAt)}
                </p>

                <BoutonDenoncer type="signalement" idContenu={report.id} />

                {/* Soutenir le signalement */}
                <div className="report-support-section">
                  <button
                    type="button"
                    className={`report-support-button ${
                      supported ? "supported" : ""
                    }`}
                    onClick={handleSupport}
                    disabled={supportLoading}
                  >
                    {supportLoading
                      ? "Enregistrement..."
                      : supported
                        ? "♥ Retirer mon soutien"
                        : "♡ Soutenir le signalement"}
                  </button>

                  <p className="report-support-count">
                    {supportCount} soutien{supportCount > 1 ? "s" : ""}
                  </p>

                  {supportError && (
                    <p className="report-feedback error">
                      {supportError}
                    </p>
                  )}
                </div>

                {/* Suivi du traitement */}
                <div className="report-tracking">
                  <h3>Suivi du traitement</h3>

                  {report.status === "REJETE" ? (
                    <p>Ce signalement a été rejeté.</p>
                  ) : (
                    <div className="report-timeline">
                      {treatmentSteps.map((step, index) => {
                        const completed = index <= currentIndex;

                        return (
                          <div
                            key={step.value}
                            className={`timeline-step ${
                              completed ? "completed" : ""
                            }`}
                          >
                            <div className="timeline-marker">
                              {completed ? "✓" : index + 1}
                            </div>

                            <span>{step.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Commentaires */}
                <div className="report-comments">
                  <h3>Commentaires ({comments.length})</h3>

                  <form onSubmit={handleCommentSubmit}>
                    <textarea
                      value={commentText}
                      onChange={(event) =>
                        setCommentText(event.target.value)
                      }
                      placeholder="Écrivez votre commentaire..."
                      rows={3}
                      maxLength={1000}
                      required
                    />

                    <div className="comment-form-footer">
                      <span>
                        {commentText.length}/1000 caractères
                      </span>

                      <button
                        type="submit"
                        className="comment-send-button"
                        disabled={
                          commentSending || !commentText.trim()
                        }
                      >
                        {commentSending ? "Envoi..." : "Envoyer"}
                      </button>
                    </div>
                  </form>

                  {commentError && (
                    <p className="report-feedback error">
                      {commentError}
                    </p>
                  )}

                  {commentSuccess && (
                    <p className="report-feedback success">
                      {commentSuccess}
                    </p>
                  )}

                  <div className="report-comments-list">
                    {commentsLoading ? (
                      <p>Chargement des commentaires...</p>
                    ) : comments.length === 0 ? (
                      <p className="no-comments">
                        Aucun commentaire pour le moment.
                        Soyez le premier à commenter !
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div
                          className="report-comment"
                          key={comment.id}
                        >
                          <div className="comment-header">
                            <strong>{comment.auteur}</strong>
                            <span>
                              {formatDateTime(comment.date)}
                            </span>
                          </div>

                          <p>{comment.contenu}</p>
                          <BoutonDenoncer type="commentaire" idContenu={comment.id} />
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

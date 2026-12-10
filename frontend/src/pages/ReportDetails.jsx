
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./ReportDetails.css";

const STORAGE_KEY = "monQuartierReports";

const steps = [
  "Signalé",
  "Validé",
  "Pris en charge",
  "En cours",
  "Résolu",
];

function readReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function ReportDetails() {
  const { id } = useParams();

  const [report, setReport] = useState(null);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    const reports = readReports();

    const selected = reports.find(
      (item) => String(item.id) === String(id)
    );

    setReport(selected || null);
  }, [id]);

  function updateReport(updatedReport) {
    const reports = readReports().map((item) =>
      String(item.id) === String(id) ? updatedReport : item
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    setReport(updatedReport);
  }

  function toggleSupport() {
    if (!report) return;

    const supports = report.supports || [];
    const userKey = "local-user";
    const alreadySupported = supports.includes(userKey);

    updateReport({
      ...report,
      supports: alreadySupported
        ? supports.filter((key) => key !== userKey)
        : [...supports, userKey],
    });
  }

  function submitComment(event) {
    event.preventDefault();

    const text = commentText.trim();

    if (!text || !report) return;

    const comment = {
      id: Date.now(),
      author: "Utilisateur",
      text,
      createdAt: new Date().toISOString(),
    };

    updateReport({
      ...report,
      comments: [...(report.comments || []), comment],
    });

    setCommentText("");
  }

  const currentStep = report
    ? steps.indexOf(report.status || "Signalé")
    : 0;

  const supported = report
    ? (report.supports || []).includes("local-user")
    : false;

  return (
    <div className="details-phone-preview">
      <div className="details-phone-screen">

        {/* Barre de statut */}
        <div className="details-status-bar">
          <span>14:37</span>
          <span>● ▮▮ Wi-Fi 87%</span>
        </div>

        <div className="details-page">

          {/* En-tête */}
          <header className="details-header">
            <Link to="/my-reports" className="details-back-link">
              ‹
            </Link>

            <h1>Détail du signalement</h1>
          </header>

          {/* Contenu défilant */}
          <main className="details-content">
            {!report ? (
              <div className="details-empty-state">
                <span>📍</span>
                <h2>Signalement introuvable</h2>
                <p>
                  Ce signalement n’existe pas ou a été supprimé.
                </p>

                <Link to="/my-reports" className="details-return-button">
                  Retour à mes signalements
                </Link>
              </div>
            ) : (
              <>
                {report.photo && (
                  <img
                    className="details-photo"
                    src={report.photo}
                    alt={report.title}
                  />
                )}

                <span className="details-status-badge">
                  {report.status || "Signalé"}
                </span>

                <h2 className="details-title">
                  {report.title}
                </h2>

                <p className="details-address">
                  📍 {report.address || "Localisation non précisée"}
                </p>

                <p className="details-date">
                  Publié le{" "}
                  {report.createdAt
                    ? report.createdAt
                    : "—"}
                </p>

                {/* Description */}
                <section className="details-section">
                  <h3>Description</h3>

                  <p className="details-description">
                    {report.description ||
                      "Aucune description fournie."}
                  </p>
                </section>

                {/* Soutien */}
                <section className="details-section support-section">
                  <h3>Soutenir ce signalement</h3>

                  <p>
                    Aidez à attirer l’attention sur ce problème
                    dans votre quartier.
                  </p>

                  <button
                    type="button"
                    className={`support-button ${
                      supported ? "supported" : ""
                    }`}
                    onClick={toggleSupport}
                  >
                    {supported
                      ? "✓ Vous soutenez ce signalement"
                      : "♡ Moi aussi, je suis concerné"}

                    <span>
                      {report.supports?.length || 0}
                    </span>
                  </button>
                </section>

                {/* Suivi du traitement */}
                <section className="details-section">
                  <h3>Suivi du traitement</h3>

                  <div className="status-timeline">
                    {steps.map((step, index) => (
                      <div
                        key={step}
                        className={`timeline-step ${
                          currentStep >= index ? "completed" : ""
                        }`}
                      >
                        <div className="timeline-marker">
                          {currentStep >= index
                            ? "✓"
                            : index + 1}
                        </div>

                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Commentaires */}
                <section className="details-section comments-section">
                  <h3>
                    Commentaires ({report.comments?.length || 0})
                  </h3>

                  {(report.comments || []).map((comment) => (
                    <div className="comment-card" key={comment.id}>
                      <div className="comment-heading">
                        <strong>{comment.author}</strong>

                        <span>
                          {comment.createdAt
                            ? new Date(
                                comment.createdAt
                              ).toLocaleDateString("fr-FR")
                            : ""}
                        </span>
                      </div>

                      <p>{comment.text}</p>
                    </div>
                  ))}

                  <form
                    onSubmit={submitComment}
                    className="comment-form"
                  >
                    <textarea
                      value={commentText}
                      onChange={(event) =>
                        setCommentText(event.target.value)
                      }
                      placeholder="Ajouter un commentaire..."
                      rows={3}
                    />

                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                    >
                      Envoyer
                    </button>
                  </form>
                </section>
              </>
            )}
          </main>

          {/* Navigation inférieure */}
          <nav className="details-bottom-nav">
            <Link to="/" className="details-nav-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link
              to="/create-report"
              className="details-nav-item"
            >
              <span>＋</span>
              <small>Signaler</small>
            </Link>

            <Link
              to="/my-reports"
              className="details-nav-item active"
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

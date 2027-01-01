import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Logo from "../components/Logo";
import "./AgentDashboard.css";

function AgentDashboard() {
  const [sectionActive, setSectionActive] = useState("accueil");
  const [signalements, setSignalements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [motifs, setMotifs] = useState({});
  const [photos, setPhotos] = useState({});
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [service, setService] = useState("Chargement...");

  useEffect(() => {
    api
      .get("/agent/service")
      .then(({ data }) =>
        setService(
          data.services.map((s) => s.nom_service).join(", ") ||
          "Aucun service associé"
        )
      )
      .catch(() => setService("Service indisponible"));
  }, []);

  useEffect(() => {
    let actif = true;

    const chargerAffectations = async () => {
      try {
        const response = await api.get("/agent/signalements");

        if (actif) {
          setSignalements(response.data.signalements || []);
        }
      } catch (err) {
        console.error("Erreur chargement affectations :", err);

        if (actif) {
          setError(
            err.response?.data?.message ||
            "Impossible de charger vos affectations."
          );
        }
      } finally {
        if (actif) setLoading(false);
      }
    };

    chargerAffectations();

    return () => {
      actif = false;
    };
  }, []);

  const normaliserStatut = (statut) =>
    String(statut || "")
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll(" ", "_");

  const enCours = signalements.filter((s) =>
    ["PRIS_EN_CHARGE", "EN_COURS"].includes(
      normaliserStatut(s.statut)
    )
  ).length;

  const resolus = signalements.filter(
    (s) => normaliserStatut(s.statut) === "RESOLU"
  ).length;

  const signalementsAffiches = signalements.filter((s) => {
  const statut = normaliserStatut(s.statut);

  if (sectionActive === "interventions") {
    return ["PRIS_EN_CHARGE", "EN_COURS"].includes(statut);
  }

  return true;
});

  const formaterDate = (date) => {
    if (!date) return "Date non disponible";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  // Prendre en charge un signalement
  const handlePrendreEnCharge = async (idSignalement) => {
    setProcessingId(idSignalement);
    setActionMessage("");
    setActionError("");

    try {
      const response = await api.put(
        `/agent/signalements/${idSignalement}/prendre-en-charge`
      );

      setSignalements((anciens) =>
        anciens.map((s) =>
          s.id_signalement === idSignalement
            ? { ...s, statut: response.data.statut }
            : s
        )
      );

      setActionMessage(response.data.message);
    } catch (err) {
      console.error("Erreur prise en charge :", err);

      setActionError(
        err.response?.data?.message ||
        "Impossible de prendre en charge ce signalement."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Modifier le statut d'un signalement
  const handleModifierStatut = async (idSignalement, statut) => {
    setProcessingId(idSignalement);
    setActionMessage("");
    setActionError("");

    try {
      const response = await api.put(
        `/agent/signalements/${idSignalement}/statut`,
        {
          statut,
          motif: motifs[idSignalement] || null
        }
      );

      setSignalements((anciens) =>
        anciens.map((s) =>
          s.id_signalement === idSignalement
            ? { ...s, statut: response.data.statut }
            : s
        )
      );

      setMotifs((anciens) => ({
        ...anciens,
        [idSignalement]: ""
      }));

      setActionMessage(response.data.message);
    } catch (err) {
      console.error("Erreur modification statut :", err);

      setActionError(
        err.response?.data?.message ||
        "Impossible de modifier le statut."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Ajouter une photo après intervention
const handleAjouterPhoto = async (idSignalement) => {
  const photo = photos[idSignalement];

  if (!photo) {
    setPhotoError("Veuillez sélectionner une photo.");
    return;
  }

  const formData = new FormData();
  formData.append("photo", photo);

  setUploadingPhotoId(idSignalement);
  setPhotoMessage("");
  setPhotoError("");

  try {
    const response = await api.post(
      `/agent/signalements/${idSignalement}/photo-intervention`,
      formData
    );

    setPhotoMessage(response.data.message);

    setPhotos((anciennes) => ({
      ...anciennes,
      [idSignalement]: null
    }));

  } catch (err) {
    console.error("Erreur ajout photo intervention :", err);

    setPhotoError(
      err.response?.data?.message ||
      "Impossible d'ajouter la photo d'intervention."
    );
  } finally {
    setUploadingPhotoId(null);
  }
};

  return (
    <div className="agent-page">
      <div className="agent-screen">

        <header className="agent-header">
          <Logo espace="agent" />

          <Link
            to="/agent-notifications"
            className="agent-notification"
            aria-label="Notifications"
            title="Notifications"
          >
            🔔
          </Link>
        </header>

       <main className="agent-content">

        {sectionActive === "accueil" && (
          <>

            <section className="agent-welcome">
              <p className="agent-eyebrow">TABLEAU DE BORD</p>
              <h1>Bonjour, Agent !</h1>
              <p><strong>🏢 {service}</strong></p>
              <p>
                Consultez vos missions et suivez vos interventions.
              </p>
            </section>


            <section className="agent-section">
              <div className="agent-section-heading">
                <h2>Mon activité</h2>
              </div>

              <div className="agent-statistics">

                <article className="agent-stat-card">
                  <div className="agent-stat-icon">📋</div>
                  <strong>{signalements.length}</strong>
                  <span>Mes affectations</span>
                </article>

                <article className="agent-stat-card">
                  <div className="agent-stat-icon">🔧</div>
                  <strong>{enCours}</strong>
                  <span>En cours</span>
                </article>

                <article className="agent-stat-card">
                  <div className="agent-stat-icon agent-stat-icon-green">
                    ✓
                  </div>
                  <strong>{resolus}</strong>
                  <span>Résolus</span>
                </article>

              </div>
            </section>

          </>
        )}
          
          {sectionActive !== "accueil" && (
          <section className="agent-section">

            <div className="agent-section-heading">
              <h2>
                {sectionActive === "interventions"
                  ? "Mes interventions"
                  : "Mes affectations"}
              </h2>
              <span>{signalements.length}</span>
            </div>

            {actionMessage && (
              <div className="agent-success">
                {actionMessage}
              </div>
            )}

            {actionError && (
              <div className="agent-error">
                {actionError}
              </div>
            )}

            {photoMessage && (
              <div className="agent-success">
                {photoMessage}
              </div>
            )}

            {photoError && (
              <div className="agent-error">
                {photoError}
              </div>
            )}

            {loading ? (
            <div className="agent-empty">
              <div className="agent-empty-icon">
                {sectionActive === "interventions" ? "🔧" : "📋"}
              </div>

              <h3>
                {sectionActive === "interventions"
                  ? "Aucune intervention en cours"
                  : "Aucune affectation pour le moment"}
              </h3>

              <p>
                {sectionActive === "interventions"
                  ? "Les signalements pris en charge apparaîtront ici."
                  : "Les signalements qui vous seront attribués apparaîtront ici."}
              </p>
            </div>
            ) : error ? (
              <div className="agent-error">{error}</div>
            ) : signalementsAffiches.length === 0 ? (
              <div className="agent-empty">
                <div className="agent-empty-icon">📋</div>
                <h3>Aucune affectation pour le moment</h3>
                <p>
                  Les signalements qui vous seront attribués
                  apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="agent-reports-list">
                {signalementsAffiches.map((s) => {
                  const statut = normaliserStatut(s.statut);

                  return (
                    <article
                      className="agent-report-card"
                      key={s.id_affectation}
                    >
                      <div className="agent-report-top">
                        <span className="agent-category">
                          {s.nom_categorie || "Autre catégorie"}
                        </span>

                        <span className="agent-status">
                          {s.statut}
                        </span>
                      </div>

                      <h3>{s.titre}</h3>

                      <p className="agent-description">
                        {s.description}
                      </p>

                      <div className="agent-report-info">
                        <span>
                          📍 {s.adresse || s.nom_quartier ||
                            "Localisation non précisée"}
                        </span>

                        <span>
                          📅 {formaterDate(s.date_affectation)}
                        </span>

                        <span>
                          ⚡ Priorité : {s.priorite || "Non définie"}
                        </span>
                      </div>

                      {statut === "VALIDE" && (
                        <button
                          type="button"
                          className="agent-action-button"
                          onClick={() =>
                            handlePrendreEnCharge(s.id_signalement)
                          }
                          disabled={processingId !== null}
                        >
                          {processingId === s.id_signalement
                            ? "Traitement en cours..."
                            : "🔧 Prendre en charge"}
                        </button>
                      )}

                      {statut === "PRIS_EN_CHARGE" && (
                        <>
                          <p className="agent-action-done">
                            ✓ Signalement pris en charge
                          </p>

                          <button
                            type="button"
                            className="agent-action-button"
                            onClick={() =>
                              handleModifierStatut(
                                s.id_signalement,
                                "EN_COURS"
                              )
                            }
                            disabled={processingId !== null}
                          >
                            {processingId === s.id_signalement
                              ? "Traitement en cours..."
                              : "▶ Démarrer l'intervention"}
                          </button>
                        </>
                      )}

                      {statut === "EN_COURS" && (
                        <>
                          <label className="agent-motif-label">
                            Détails de l'intervention (facultatif)
                          </label>

                          <textarea
                            className="agent-motif-input"
                            placeholder="Décrivez brièvement votre intervention..."
                            value={motifs[s.id_signalement] || ""}
                            onChange={(e) =>
                              setMotifs((anciens) => ({
                                ...anciens,
                                [s.id_signalement]: e.target.value
                              }))
                            }
                            disabled={processingId !== null}
                          />

                          <button
                            type="button"
                            className="agent-action-button agent-finish-button"
                            onClick={() =>
                              handleModifierStatut(
                                s.id_signalement,
                                "RESOLU"
                              )
                            }
                            disabled={processingId !== null}
                          >
                            {processingId === s.id_signalement
                              ? "Traitement en cours..."
                              : "✓ Terminer l'intervention"}
                          </button>
                        </>
                      )}

                      {statut === "RESOLU" && (
                        <p className="agent-action-done">
                          ✓ Intervention terminée
                        </p>
                      )}

                      {["EN_COURS", "RESOLU"].includes(statut) && (
                      <div className="agent-photo-upload">

                        <label className="agent-motif-label">
                          📷 Photo après intervention
                        </label>

                        <input
                          key={`${s.id_signalement}-${photos[s.id_signalement]?.name || "vide"}`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) =>
                            setPhotos((anciennes) => ({
                              ...anciennes,
                              [s.id_signalement]: e.target.files[0] || null
                            }))
                          }
                          disabled={uploadingPhotoId !== null}
                        />

                        <button
                          type="button"
                          className="agent-action-button"
                          onClick={() => handleAjouterPhoto(s.id_signalement)}
                          disabled={
                            !photos[s.id_signalement] ||
                            uploadingPhotoId !== null
                          }
                        >
                          {uploadingPhotoId === s.id_signalement
                            ? "Envoi en cours..."
                            : "📤 Ajouter la photo"}
                        </button>

                      </div>
                    )}
                    </article>
                  );
                })}
              </div>
            )}

          </section>
          )}

        </main>

        <nav className="agent-bottom-nav">
          <button
            type="button"
            className={`agent-nav-item ${
              sectionActive === "accueil" ? "agent-nav-active" : ""
            }`}
            onClick={() => {
              setSectionActive("accueil");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span>⌂</span>
            <small>Accueil</small>
          </button>

          <button
            type="button"
            className={`agent-nav-item ${
              sectionActive === "affectations" ? "agent-nav-active" : ""
            }`}
            onClick={() => setSectionActive("affectations")}
          >
            <span>📋</span>
            <small>Affectations</small>
          </button>

          <button
            type="button"
            className={`agent-nav-item ${
              sectionActive === "interventions" ? "agent-nav-active" : ""
            }`}
            onClick={() => setSectionActive("interventions")}
          >
            <span>🔧</span>
            <small>Interventions</small>
          </button>

         <Link
          to="/agent-profil"
          className={`agent-nav-item ${
            sectionActive === "profil" ? "agent-nav-active" : ""
          }`}
        >
          <span>👤</span>
          <small>Profil</small>
        </Link>
        </nav>
      </div>
    </div>
  );
}

export default AgentDashboard;
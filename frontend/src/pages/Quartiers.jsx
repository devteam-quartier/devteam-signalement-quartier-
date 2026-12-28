
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";
import "./Quartiers.css";
import AdminSidebar from "../components/AdminSidebar";
import api from "../services/api";

function Quartiers() {
  const [quartiers, setQuartiers] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");

  const [form, setForm] = useState({
    nom_quartier: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Charger les quartiers
  async function loadQuartiers() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/quartiers");
      const data = response.data;

      const liste = Array.isArray(data)
        ? data
        : data.quartiers || [];

      setQuartiers(liste);
    } catch (err) {
      console.error("Erreur chargement quartiers :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de charger les quartiers."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuartiers();
  }, []);

  // Recherche et filtrage
  const filteredQuartiers = quartiers.filter((quartier) => {
    const term = search.toLowerCase();

    const matchesSearch =
      (quartier.nom_quartier || "").toLowerCase().includes(term) ||
      (quartier.description || "").toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "Tous" ||
      (statusFilter === "Actifs" && quartier.actif) ||
      (statusFilter === "Inactifs" && !quartier.actif);

    return matchesSearch && matchesStatus;
  });

  const activeCount = quartiers.filter((q) => q.actif).length;
  const inactiveCount = quartiers.length - activeCount;

  // Ajouter
  function openAddModal() {
    setEditingId(null);
    setForm({
      nom_quartier: "",
      description: "",
    });
    setError("");
    setShowModal(true);
  }

  // Modifier
  function openEditModal(quartier) {
    setEditingId(quartier.id_quartier);

    setForm({
      nom_quartier: quartier.nom_quartier || "",
      description: quartier.description || "",
    });

    setError("");
    setShowModal(true);
  }

  // Enregistrer
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.nom_quartier.trim()) {
      setError("Le nom du quartier est obligatoire.");
      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await api.put(`/quartiers/${editingId}`, {
          nom_quartier: form.nom_quartier.trim(),
          description: form.description.trim(),
        });

        setSuccess("Quartier modifié avec succès.");
      } else {
        await api.post("/quartiers", {
          nom_quartier: form.nom_quartier.trim(),
          description: form.description.trim(),
        });

        setSuccess("Quartier ajouté avec succès.");
      }

      setShowModal(false);
      await loadQuartiers();
    } catch (err) {
      console.error("Erreur enregistrement quartier :", err);

      setError(
        err.response?.data?.message ||
        "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSaving(false);
    }
  }

  // Activer ou désactiver
  async function toggleStatus(quartier) {
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/quartiers/${quartier.id_quartier}/statut`,
        { actif: !quartier.actif }
      );

      setSuccess(
        quartier.actif
          ? "Quartier désactivé avec succès."
          : "Quartier activé avec succès."
      );

      await loadQuartiers();
    } catch (err) {
      console.error("Erreur changement statut :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de modifier le statut du quartier."
      );
    }
  }

  // Supprimer
  async function deleteQuartier(quartier) {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le quartier "${quartier.nom_quartier}" ?`
    );

    if (!confirmation) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/quartiers/${quartier.id_quartier}`);

      setSuccess("Quartier supprimé avec succès.");
      await loadQuartiers();
    } catch (err) {
      console.error("Erreur suppression quartier :", err);

      setError(
        err.response?.data?.message ||
        "Impossible de supprimer ce quartier."
      );
    }
  }

  return (
    <div className="admin-phone-preview">
      <div className="admin-phone-screen">

        {/* EN-TÊTE */}
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Ouvrir le menu"
          >
            ☰
          </button>

          <div className="admin-topbar-title">
            <span>Mon Quartier</span>
            <h1>Administration</h1>
          </div>

          <Link
            to="/notifications"
            className="admin-notification"
            aria-label="Notifications"
          >
            ♧
            <span>3</span>
          </Link>
        </header>

        {/* MENU */}
        <AdminSidebar
          menuOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <main className="admin-main">

          <div className="admin-breadcrumb">
            Administration / Quartiers
          </div>

          {/* TITRE */}
          <section className="quartiers-page-heading">
            <h2>Gestion des quartiers</h2>
            <p>
              Consultez et gérez les quartiers de la commune.
            </p>
          </section>

          {/* STATISTIQUES */}
          <section className="quartiers-stats">

            <article className="quartiers-stat-card">
              <div className="quartiers-stat-icon">⌂</div>
              <div>
                <span>Total quartiers</span>
                <strong>{quartiers.length}</strong>
              </div>
            </article>

            <article className="quartiers-stat-card">
              <div className="quartiers-stat-icon green">✓</div>
              <div>
                <span>Quartiers actifs</span>
                <strong>{activeCount}</strong>
              </div>
            </article>

            <article className="quartiers-stat-card">
              <div className="quartiers-stat-icon orange">◷</div>
              <div>
                <span>Quartiers inactifs</span>
                <strong>{inactiveCount}</strong>
              </div>
            </article>

          </section>

          {/* LISTE */}
          <section className="quartiers-section">

            <div className="quartiers-heading">
              <div>
                <h3>Liste des quartiers</h3>
                <span>{filteredQuartiers.length} résultat(s)</span>
              </div>

              <button
                className="quartiers-add-button"
                onClick={openAddModal}
              >
                + Ajouter
              </button>
            </div>

            {success && (
              <div className="quartiers-message success">
                {success}
              </div>
            )}

            {error && !showModal && (
              <div className="quartiers-message error">
                {error}
              </div>
            )}

            {/* RECHERCHE */}
            <div className="quartiers-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Rechercher un quartier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* FILTRE */}
            <select
              className="quartiers-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="Tous">Tous les quartiers</option>
              <option value="Actifs">Quartiers actifs</option>
              <option value="Inactifs">Quartiers inactifs</option>
            </select>

            {/* CHARGEMENT */}
            {loading && (
              <div className="quartiers-loading">
                Chargement des quartiers...
              </div>
            )}

            {/* TABLEAU */}
            {!loading && (
              <div className="quartiers-table-container">

                {filteredQuartiers.length > 0 ? (
                  <table className="quartiers-table">
                    <thead>
                      <tr>
                        <th>Quartiers</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredQuartiers.map((quartier) => (
                        <tr key={quartier.id_quartier}>

                          <td className="quartier-name-cell">
                            <span className="quartier-small-icon">
                              ⌂
                            </span>
                            <span>{quartier.nom_quartier}</span>
                          </td>

                          <td>
                            <span
                              className={
                                quartier.actif
                                  ? "quartier-status active"
                                  : "quartier-status inactive"
                              }
                            >
                              {quartier.actif ? "Actif" : "Inactif"}
                            </span>
                          </td>

                          <td>
                            <div className="quartier-actions">

                              <button
                                className="quartier-icon-button edit"
                                onClick={() => openEditModal(quartier)}
                                title="Modifier"
                                aria-label="Modifier"
                              >
                                ✎
                              </button>

                              <button
                                className="quartier-icon-button toggle"
                                onClick={() => toggleStatus(quartier)}
                                title={
                                  quartier.actif
                                    ? "Désactiver"
                                    : "Activer"
                                }
                                aria-label={
                                  quartier.actif
                                    ? "Désactiver"
                                    : "Activer"
                                }
                              >
                                {quartier.actif ? "◷" : "✓"}
                              </button>

                              <button
                                className="quartier-icon-button delete"
                                onClick={() => deleteQuartier(quartier)}
                                title="Supprimer"
                                aria-label="Supprimer"
                              >
                                ×
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="quartiers-empty">
                    <span>⌂</span>
                    <h3>Aucun quartier</h3>
                    <p>
                      Aucun quartier ne correspond à votre recherche.
                    </p>
                    <button onClick={openAddModal}>
                      + Ajouter un quartier
                    </button>
                  </div>
                )}

              </div>
            )}

          </section>

          <div className="quartiers-info">
            Les quartiers affichés proviennent de la base de données.
            Les modifications sont enregistrées via le serveur.
          </div>

        </main>

        {/* MODALE */}
        {showModal && (
          <div
            className="quartiers-modal-overlay"
            onClick={() => !saving && setShowModal(false)}
          >
            <div
              className="quartiers-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="quartiers-modal-header">
                <div>
                  <span>GESTION DES QUARTIERS</span>
                  <h3>
                    {editingId !== null
                      ? "Modifier le quartier"
                      : "Nouveau quartier"}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  aria-label="Fermer"
                >
                  ✕
                </button>
              </div>

              {error && (
                <div className="quartiers-message error">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <label>
                  Nom du quartier *

                  <input
                    type="text"
                    value={form.nom_quartier}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nom_quartier: e.target.value,
                      })
                    }
                    placeholder="Ex : Amriou"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Description

                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    placeholder="Description du quartier..."
                    rows={4}
                  />
                </label>

                <div className="quartiers-modal-actions">

                  <button
                    type="button"
                    className="quartiers-cancel-button"
                    onClick={() => setShowModal(false)}
                    disabled={saving}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="quartiers-save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Enregistrement..."
                      : editingId !== null
                        ? "Enregistrer"
                        : "Ajouter"}
                  </button>

                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Quartiers;

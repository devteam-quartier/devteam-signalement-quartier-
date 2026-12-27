
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

const API_URL = "http://localhost:5000/api/categories";

const menuItems = [
  { icon: "📊", label: "Tableau de bord", path: "/admin" },
  { icon: "👥", label: "Utilisateurs", path: "/admin/users" },
  { icon: "⚙️", label: "Services", path: "/admin/services" },
  { icon: "▦", label: "Catégories", path: "/admin/categories" },
  { icon: "📍", label: "Quartiers", path: "/admin/districts" },
  { icon: "🛡️", label: "Règles", path: "/admin/rules" },
  { icon: "📢", label: "Annonces", path: "/admin/announcements" },
  { icon: "📋", label: "Audit", path: "/admin/audit" },
  { icon: "⚙️", label: "Paramètres", path: "/admin/settings" },
];

const getIcon = (name = "") => {
  const icons = {
    ECLAIRAGE_PUBLIC: "💡",
    VOIRIE: "🛣️",
    DECHETS: "♻️",
    ESPACES_VERTS: "🌳",
    ASSAINISSEMENT: "🚰",
    EAU: "💧",
    SIGNALISATION: "🚦",
    MOBILIER_URBAIN: "🪑",
    AUTRE: "📌",
  };

  return icons[name.toUpperCase()] || "📌";
};

function Admin() {
  const [categories, setCategories] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    actif: true,
  });

  const getHeaders = () => {
    const token = sessionStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // Charger les catégories depuis Neon
  const fetchCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible de charger les catégories");
      }

      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openNewCategory = () => {
    setEditingCategory(null);
    setForm({
      name: "",
      description: "",
      actif: true,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.nom_categorie,
      description: category.description || "",
      actif: category.actif,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "actif" ? value === "true" : value,
    }));
  };

  // Ajouter ou modifier une catégorie dans Neon
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Le nom de la catégorie est obligatoire.");
      return;
    }

    setSaving(true);
    setError("");

    const categoryData = {
      nom_categorie: form.name.trim(),
      description: form.description.trim(),
      actif: form.actif,
    };

    try {
      const url = editingCategory
        ? `${API_URL}/${editingCategory.id_categorie}`
        : API_URL;

      const response = await fetch(url, {
        method: editingCategory ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(categoryData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'enregistrement");
      }

      setShowModal(false);
      setSuccess(
        editingCategory
          ? "Catégorie modifiée avec succès."
          : "Catégorie ajoutée avec succès."
      );

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Supprimer une catégorie dans Neon
  const deleteCategory = async (id) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette catégorie ?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la suppression");
      }

      setSuccess("Catégorie supprimée avec succès.");
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-phone-preview">
      <div className="admin-phone-screen">

        <header className="admin-topbar">
          <button
            type="button"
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

        {menuOpen && (
          <div
            className="admin-menu-overlay"
            onClick={() => setMenuOpen(false)}
          >
            <aside
              className="admin-sidebar"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-sidebar-header">
                <div>
                  <div className="admin-brand-icon">📍</div>
                  <h2>Mon Quartier</h2>
                  <p>Espace administrateur</p>
                </div>

                <button
                  type="button"
                  className="admin-menu-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Fermer le menu"
                >
                  ✕
                </button>
              </div>

              <nav className="admin-menu">
                {menuItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={
                      item.label === "Catégories"
                        ? "admin-menu-item active"
                        : "admin-menu-item"
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="admin-menu-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>

              <div className="admin-sidebar-footer">
                MON QUARTIER © 2026
              </div>
            </aside>
          </div>
        )}

        <main className="admin-main">
          <div className="admin-breadcrumb">
            Administration / Catégories
          </div>

          <section className="admin-page-heading">
            <div>
              <span className="admin-section-label">GESTION</span>
              <h2>Catégories</h2>
              <p>
                Gérez les types de problèmes signalés
                dans votre quartier.
              </p>
            </div>

            <button
              type="button"
              className="admin-add-button"
              onClick={openNewCategory}
            >
              <span>＋</span>
              Nouvelle catégorie
            </button>
          </section>

          {error && (
            <div className="admin-error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-success-message">
              {success}
            </div>
          )}

          <section className="admin-category-summary">
            <div className="admin-summary-icon">▦</div>
            <div>
              <span>Catégories enregistrées</span>
              <strong>{categories.length}</strong>
            </div>
          </section>

          <section className="admin-category-section">
            <div className="admin-list-heading">
              <h3>Liste des catégories</h3>
              <span>{categories.length} au total</span>
            </div>

            <div className="admin-category-list">
              {loading ? (
                <p>Chargement des catégories...</p>
              ) : (
                <>
                  {categories.map((category) => (
                    <article
                      className="admin-category-card"
                      key={category.id_categorie}
                    >
                      <div className="admin-card-header">
                        <div className="admin-category-icon">
                          {getIcon(category.nom_categorie)}
                        </div>

                        <div className="admin-card-title">
                          <h3>{category.nom_categorie}</h3>
                          <span>
                            {category.actif ? "Catégorie active" : "Catégorie inactive"}
                          </span>
                        </div>

                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-edit-button"
                            title="Modifier"
                            aria-label={`Modifier ${category.nom_categorie}`}
                            onClick={() => openEditCategory(category)}
                          >
                            ✏️
                          </button>

                          <button
                            type="button"
                            className="admin-delete-button"
                            title="Supprimer"
                            aria-label={`Supprimer ${category.nom_categorie}`}
                            onClick={() => deleteCategory(category.id_categorie)}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      <div className="admin-card-divider"></div>

                      <div className="admin-card-details">
                        <div className="admin-detail-item">
                          <span className="admin-detail-label">
                            Description
                          </span>
                          <p>{category.description || "Non définie"}</p>
                        </div>
                      </div>
                    </article>
                  ))}

                  {categories.length === 0 && (
                    <div className="admin-empty">
                      <span>📂</span>
                      <h3>Aucune catégorie</h3>
                      <p>Ajoutez une catégorie pour commencer.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </main>

        {showModal && (
          <div className="admin-modal-overlay">
            <form className="admin-modal" onSubmit={handleSubmit}>
              <div className="admin-modal-heading">
                <div>
                  <span>GESTION DES CATÉGORIES</span>
                  <h2>
                    {editingCategory
                      ? "Modifier la catégorie"
                      : "Nouvelle catégorie"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="admin-modal-close"
                  aria-label="Fermer"
                >
                  ✕
                </button>
              </div>

              <div className="admin-form-group">
                <label htmlFor="category-name">
                  Nom de la catégorie
                </label>
                <input
                  id="category-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ex : TRANSPORT"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="category-description">
                  Description
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Décrivez les problèmes concernés..."
                  rows="3"
                />
              </div>

              {editingCategory && (
                <div className="admin-form-group">
                  <label htmlFor="category-active">État</label>
                  <select
                    id="category-active"
                    name="actif"
                    value={String(form.actif)}
                    onChange={handleChange}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              )}

              {error && (
                <div className="admin-error-message">{error}</div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;

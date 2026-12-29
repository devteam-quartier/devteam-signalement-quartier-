import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Tags,
  CheckCircle2,
  XCircle,
  Info,
  X,
} from "lucide-react";
import "./Admin.css";
import AdminLayout from "../layouts/AdminLayout";

const API_URL = "/api/categories";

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

  return icons[name] || "📌";
};

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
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

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible de charger les catégories.");
      }

      setCategories(
        Array.isArray(data) ? data : data.categories || []
      );
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
  }, []);

  const activeCategories = categories.filter((category) => category.actif);
  const inactiveCategories = categories.filter((category) => !category.actif);

  const filteredCategories = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return categories;

    return categories.filter((category) =>
      [
        category.nom_categorie,
        category.description,
      ]
        .filter(Boolean)
        .some((item) => item.toLowerCase().includes(value))
    );
  }, [categories, search]);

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
      name: category.nom_categorie || "",
      description: category.description || "",
      actif: Boolean(category.actif),
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Veuillez saisir le nom de la catégorie.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        nom_categorie: form.name.trim(),
        description: form.description.trim(),
        actif: form.actif,
      };

      const isEditing = editingCategory !== null;

      const url = isEditing
        ? `${API_URL}/${editingCategory.id_categorie}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible d'enregistrer la catégorie.");
      }

      setShowModal(false);
      setSuccess(
        isEditing
          ? "Catégorie modifiée avec succès."
          : "Catégorie ajoutée avec succès."
      );

      await fetchCategories();
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la catégorie "${category.nom_categorie}" ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/${category.id_categorie}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Impossible de supprimer la catégorie.");
      }

      setSuccess("Catégorie supprimée avec succès.");
      await fetchCategories();
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-main">
          <div className="admin-breadcrumb">
            Administration <span>/</span> Catégories
          </div>

          <div className="admin-page-heading admin-categories-heading">
            <div>
              <span className="admin-heading-label">GESTION</span>
              <h2>Gestion des catégories</h2>
              <p>
                Gérez les types de problèmes signalés dans votre quartier.
              </p>
            </div>

            <button
              type="button"
              className="admin-add-button"
              onClick={openNewCategory}
            >
              <Plus size={17} />
              <span>Ajouter</span>
            </button>
          </div>

          {success && (
            <div className="admin-feedback success">
              <CheckCircle2 size={17} />
              {success}
              <button type="button" onClick={() => setSuccess("")}>
                <X size={15} />
              </button>
            </div>
          )}

          {error && !showModal && (
            <div className="admin-feedback error">
              <XCircle size={17} />
              {error}
              <button type="button" onClick={() => setError("")}>
                <X size={15} />
              </button>
            </div>
          )}

          <div className="categories-stats">
            <div className="categories-stat-card">
              <div className="categories-stat-icon">
                <Tags size={17} />
              </div>
              <div>
                <span>Total des catégories</span>
                <strong>{categories.length}</strong>
              </div>
            </div>

            <div className="categories-stat-card">
              <div className="categories-stat-icon active-icon">
                <CheckCircle2 size={17} />
              </div>
              <div>
                <span>Catégories actives</span>
                <strong>{activeCategories.length}</strong>
              </div>
            </div>

            <div className="categories-stat-card">
              <div className="categories-stat-icon inactive-icon">
                <XCircle size={17} />
              </div>
              <div>
                <span>Catégories inactives</span>
                <strong>{inactiveCategories.length}</strong>
              </div>
            </div>
          </div>

          <section className="categories-section">
            <div className="categories-section-heading">
              <div>
                <h3>Liste des catégories</h3>
                <p>
                  {filteredCategories.length} catégorie(s) affichée(s)
                </p>
              </div>
            </div>

            <div className="categories-search-wrapper">
              <Search size={17} />
              <input
                type="search"
                className="categories-search-input"
                placeholder="Rechercher une catégorie..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="categories-empty">
                Chargement des catégories...
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="categories-empty">
                <Tags size={28} />
                <strong>Aucune catégorie trouvée</strong>
                <span>
                  {search
                    ? "Essayez avec un autre mot-clé."
                    : "Aucune catégorie n'est disponible pour le moment."}
                </span>
              </div>
            ) : (
              <div className="categories-list">
                {filteredCategories.map((category) => (
                  <article
                    className="category-card"
                    key={category.id_categorie}
                  >
                    <div className="category-card-header">
                      <div className="category-avatar">
                        {getIcon(category.nom_categorie)}
                      </div>

                      <div className="category-details">
                        <h4>{category.nom_categorie}</h4>
                        <p>
                          {category.description || "Aucune description"}
                        </p>
                      </div>

                      <span
                        className={`category-status ${
                          category.actif ? "active" : "inactive"
                        }`}
                      >
                        {category.actif ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="category-card-info">
                      <div>
                        <span>Identifiant</span>
                        <strong>#{category.id_categorie}</strong>
                      </div>

                      <div>
                        <span>État</span>
                        <strong>
                          {category.actif ? "Disponible" : "Désactivée"}
                        </strong>
                      </div>
                    </div>

                    <div className="category-actions">
                      <span>Actions</span>

                      <div className="category-action-buttons">
                        <button
                          type="button"
                          className="category-icon-button edit"
                          title="Modifier"
                          aria-label={`Modifier ${category.nom_categorie}`}
                          onClick={() => openEditCategory(category)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="category-icon-button danger"
                          title="Supprimer"
                          aria-label={`Supprimer ${category.nom_categorie}`}
                          onClick={() => deleteCategory(category)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="categories-info">
            <Info size={17} />
            <p>
              Les catégories permettent de classer les signalements des
              citoyens. Une catégorie inactive ne devrait plus être proposée
              pour les nouveaux signalements.
            </p>
          </div>
        </div>
      </div>

      {showModal && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <div>
                <h3>
                  {editingCategory
                    ? "Modifier la catégorie"
                    : "Ajouter une catégorie"}
                </h3>
                <p>Renseignez les informations de la catégorie.</p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Fermer"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="admin-feedback error">{error}</div>
              )}

              <div className="admin-form-group">
                <label htmlFor="category-name">
                  Nom de la catégorie *
                </label>
                <input
                  id="category-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ex : VOIRIE"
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
                  placeholder="Décrivez cette catégorie..."
                  rows={3}
                />
              </div>

              <label className="category-active-control">
                <input
                  type="checkbox"
                  name="actif"
                  checked={form.actif}
                  onChange={handleChange}
                />
                <span>Catégorie active</span>
              </label>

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
                  {saving
                    ? "Enregistrement..."
                    : editingCategory
                    ? "Enregistrer"
                    : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
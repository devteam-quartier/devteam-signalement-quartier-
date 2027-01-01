
import { useEffect, useState } from "react";
import {
  Settings,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Pencil,
  Trash2,
  Power,
  Info,
  X,
} from "lucide-react";

import "./Admin.css";
import "./Services.css";
import api from "../services/api";
import AdminLayout from "../layouts/AdminLayout";

function Services() {
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const [form, setForm] = useState({
    nom_service: "",
    description: "",
    telephone: "",
    email: "",
    actif: true,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Récupération des services
  async function charger() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/services");

      setServices(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Impossible de charger les services."
      );
    } finally {
      setLoading(false);
    }
  }

    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    charger();
  }, []);

  // Filtrage
  const filteredServices = services.filter((service) => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      (service.nom_service || "").toLowerCase().includes(term) ||
      (service.description || "").toLowerCase().includes(term) ||
      (service.email || "").toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "Tous" ||
      (statusFilter === "Actifs" && service.actif) ||
      (statusFilter === "Inactifs" && !service.actif);

    return matchesSearch && matchesStatus;
  });

  const activeCount = services.filter((s) => s.actif).length;
  const inactiveCount = services.length - activeCount;

  // Ajouter
  function openAddModal() {
    setEditingId(null);

    setForm({
      nom_service: "",
      description: "",
      telephone: "",
      email: "",
      actif: true,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // Modifier
  function openEditModal(service) {
    setEditingId(service.id_service);

    setForm({
      nom_service: service.nom_service || "",
      description: service.description || "",
      telephone: service.telephone || "",
      email: service.email || "",
      actif: service.actif,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // Exécuter une opération
  async function executer(action, message, id = null) {
    try {
      setError("");
      setSuccess("");
      setActionLoading(id || "form");

      await action();

      setSuccess(message);
      setShowModal(false);

      await charger();
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "L'opération a échoué."
      );
    } finally {
      setActionLoading(null);
    }
  }

  // Enregistrer
  function handleSubmit(e) {
    e.preventDefault();

    if (!form.nom_service.trim()) {
      setError("Le nom du service est obligatoire.");
      return;
    }

    const serviceData = {
      ...form,
      nom_service: form.nom_service.trim(),
    };

    executer(
      () =>
        editingId !== null
          ? api.put(`/services/${editingId}`, serviceData)
          : api.post("/services", serviceData),
      editingId !== null
        ? "Service modifié avec succès."
        : "Service ajouté avec succès."
    );
  }

  // Activer / désactiver
  function toggleStatus(service) {
    executer(
      () =>
        api.put(`/services/${service.id_service}`, {
          ...service,
          actif: !service.actif,
        }),
      service.actif
        ? "Service désactivé."
        : "Service activé.",
      service.id_service
    );
  }

  // Supprimer
  function deleteService(service) {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le service "${service.nom_service}" ?`
    );

    if (!confirmed) return;

    executer(
      () => api.delete(`/services/${service.id_service}`),
      "Service supprimé avec succès.",
      service.id_service
    );
  }

  return (
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-main">

          <div className="admin-breadcrumb">
            Administration <span>/</span> Services
          </div>

          {/* EN-TÊTE */}
          <section className="admin-page-heading services-page-heading">
            <div>
              <span className="admin-heading-label">GESTION</span>
              <h2>Gestion des services</h2>
              <p>
                Consultez et administrez les services responsables
                du traitement des signalements.
              </p>
            </div>

            <button
              type="button"
              className="admin-add-button"
              onClick={openAddModal}
            >
              <Plus size={17} />
              <span>Ajouter</span>
            </button>
          </section>

          {/* MESSAGES */}
          {error && !showModal && (
            <div className="admin-feedback error">
              <XCircle size={17} />
              {error}
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Fermer le message"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {success && (
            <div className="admin-feedback success">
              <CheckCircle2 size={17} />
              {success}
              <button
                type="button"
                onClick={() => setSuccess("")}
                aria-label="Fermer le message"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* STATISTIQUES */}
          <section className="categories-stats">

            <article className="categories-stat-card">
              <div className="categories-stat-icon">
                <Settings size={17} />
              </div>
              <div>
                <span>Total services</span>
                <strong>{services.length}</strong>
              </div>
            </article>

            <article className="categories-stat-card">
              <div className="categories-stat-icon active-icon">
                <CheckCircle2 size={17} />
              </div>
              <div>
                <span>Services actifs</span>
                <strong>{activeCount}</strong>
              </div>
            </article>

            <article className="categories-stat-card">
              <div className="categories-stat-icon inactive-icon">
                <XCircle size={17} />
              </div>
              <div>
                <span>Services inactifs</span>
                <strong>{inactiveCount}</strong>
              </div>
            </article>

          </section>

          {/* LISTE DES SERVICES */}
          <section className="categories-section">

            <div className="categories-section-heading">
              <div>
                <h3>Liste des services</h3>
                <p>
                  {filteredServices.length} résultat(s)
                </p>
              </div>
            </div>

            {/* RECHERCHE ET FILTRE */}
            <div className="services-filters">

              <div className="categories-search-wrapper">
                <Search size={17} />

                <input
                  className="categories-search-input"
                  type="search"
                  placeholder="Rechercher un service..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="services-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="Tous">Tous les services</option>
                <option value="Actifs">Services actifs</option>
                <option value="Inactifs">Services inactifs</option>
              </select>

            </div>

            {/* CARTES */}
            {loading ? (
              <div className="services-empty">
                <Settings size={26} />
                <strong>Chargement...</strong>
                <span>Récupération des services.</span>
              </div>
            ) : (
              <div className="categories-list">

                {filteredServices.map((service) => {
                  const isBusy =
                    actionLoading === service.id_service;

                  return (
                    <article
                      className="category-card"
                      key={service.id_service}
                    >

                      <div className="category-card-header">

                        <div className="category-avatar service-avatar">
                          <Settings size={21} />
                        </div>

                        <div className="category-details">
                          <h4>{service.nom_service}</h4>
                          <p>
                            {service.email || "Email non renseigné"}
                          </p>
                        </div>

                        <span
                          className={
                            service.actif
                              ? "category-status active"
                              : "category-status inactive"
                          }
                        >
                          {service.actif ? "Actif" : "Inactif"}
                        </span>

                      </div>

                      <div className="category-card-info">

                        <div>
                          <span>Téléphone</span>
                          <strong>
                            {service.telephone || "Non renseigné"}
                          </strong>
                        </div>

                        <div>
                          <span>Identifiant</span>
                          <strong>#{service.id_service}</strong>
                        </div>

                      </div>

                      <div className="service-description-user">
                        <span>Agent technique</span>
                        <p>
                          {service.agent_email
                            ? `${service.agent_prenom} ${service.agent_nom} (${service.agent_email})`
                            : "Aucun agent affecté."}
                        </p>
                      </div>

                      <div className="service-description-user">
                        <span>Description</span>
                        <p>
                          {service.description ||
                            "Aucune description définie."}
                        </p>
                      </div>

                      <div className="category-actions">
                        <span>Actions</span>

                        <div className="category-action-buttons">

                          <button
                            type="button"
                            className="category-icon-button edit"
                            title="Modifier le service"
                            aria-label="Modifier le service"
                            disabled={isBusy}
                            onClick={() => openEditModal(service)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="category-icon-button warning"
                            title={
                              service.actif
                                ? "Désactiver le service"
                                : "Activer le service"
                            }
                            aria-label={
                              service.actif
                                ? "Désactiver le service"
                                : "Activer le service"
                            }
                            disabled={isBusy}
                            onClick={() => toggleStatus(service)}
                          >
                            <Power size={16} />
                          </button>

                          <button
                            type="button"
                            className="category-icon-button danger"
                            title="Supprimer le service"
                            aria-label="Supprimer le service"
                            disabled={isBusy}
                            onClick={() => deleteService(service)}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                        {isBusy && (
                          <span className="services-action-loading">
                            Traitement en cours...
                          </span>
                        )}

                      </div>

                    </article>
                  );
                })}

                {filteredServices.length === 0 && (
                  <div className="services-empty">
                    <Settings size={27} />
                    <strong>Aucun service trouvé</strong>
                    <span>
                      Aucun service ne correspond à votre recherche.
                    </span>
                  </div>
                )}

              </div>
            )}

          </section>

          {/* INFORMATION */}
          <div className="categories-info">
            <Info size={17} />
            <p>
              Les informations affichées proviennent de la base
              de données.
            </p>
          </div>

        </div>

        {/* MODALE */}
        {showModal && (
          <div
            className="services-modal-overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setShowModal(false);
              }
            }}
          >

            <div className="services-modal">

              <div className="services-modal-header">
                <div>
                  <span>GESTION DES SERVICES</span>

                  <h3>
                    {editingId !== null
                      ? "Modifier le service"
                      : "Nouveau service"}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Fermer"
                  disabled={actionLoading === "form"}
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <div className="services-message error">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <label>
                  Nom du service *
                  <input
                    type="text"
                    value={form.nom_service}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nom_service: e.target.value,
                      })
                    }
                    placeholder="Ex : Service Voirie"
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
                    placeholder="Description des missions..."
                    rows={3}
                  />
                </label>

                <label>
                  Téléphone
                  <input
                    type="tel"
                    value={form.telephone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        telephone: e.target.value,
                      })
                    }
                    placeholder="Numéro de téléphone"
                  />
                </label>

                <label>
                  Adresse e-mail
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        email: e.target.value,
                      })
                    }
                    placeholder="service@exemple.dz"
                  />
                </label>

                <label className="services-checkbox">
                  <input
                    type="checkbox"
                    checked={form.actif}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        actif: e.target.checked,
                      })
                    }
                  />
                  Service actif
                </label>

                <div className="services-modal-actions">

                  <button
                    type="button"
                    className="services-cancel-button"
                    onClick={() => setShowModal(false)}
                    disabled={actionLoading === "form"}
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="services-save-button"
                    disabled={actionLoading === "form"}
                  >
                    {actionLoading === "form"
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
    </AdminLayout>
  );
}

export default Services;

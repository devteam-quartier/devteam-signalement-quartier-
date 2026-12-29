
import { useEffect, useState } from "react";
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

  const [form, setForm] = useState({
    nom_service: "",
    description: "",
    telephone: "",
    email: "",
    actif: true,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const filteredServices = services.filter((service) => {
    const term = search.toLowerCase();

    const matchesSearch =
      service.nom_service.toLowerCase().includes(term) ||
      (service.description || "").toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "Tous" ||
      (statusFilter === "Actifs" && service.actif) ||
      (statusFilter === "Inactifs" && !service.actif);

    return matchesSearch && matchesStatus;
  });

  const activeCount = services.filter((s) => s.actif).length;
  const inactiveCount = services.length - activeCount;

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
    setShowModal(true);
  }

  function openEditModal(service) {
    setEditingId(service.id_service);
    setForm({ ...service, description: service.description || "", telephone: service.telephone || "", email: service.email || "" });
    setError("");
    setShowModal(true);
  }

  async function charger() {
    try {
      const { data } = await api.get("/services");
      setServices(data);
    } catch (e) {
      setError(e.response?.data?.message || "Impossible de charger les services.");
    }
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { charger(); }, []);

  async function executer(action, message) {
    setError("");
    setSuccess("");
    try {
      await action();
      setSuccess(message);
      setShowModal(false);
      await charger();
    } catch (e) {
      setError(e.response?.data?.message || "L'opération a échoué.");
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    executer(
      () => (editingId !== null ? api.put(`/services/${editingId}`, form) : api.post("/services", form)),
      editingId !== null ? "Service modifié." : "Service ajouté."
    );
  }

  function toggleStatus(service) {
    executer(
      () => api.put(`/services/${service.id_service}`, { ...service, actif: !service.actif }),
      service.actif ? "Service désactivé." : "Service activé."
    );
  }

  function deleteService(service) {
    if (!window.confirm(`Supprimer le service "${service.nom_service}" ?`)) return;
    executer(() => api.delete(`/services/${service.id_service}`), "Service supprimé.");
  }

  return (
    <AdminLayout>
      <div className="admin-page">

        {/* En-tête */}

        {/* Menu latéral */}

        {/* Contenu */}
        <div className="admin-main">
          <div className="admin-breadcrumb">
            Administration / Services
          </div>

          <section className="admin-page-heading">
            <div>
              <span className="admin-section-label">GESTION</span>
              <h2>Services</h2>
              <p>
                Gérez les services responsables du traitement
                des signalements.
              </p>
            </div>
          </section>

          {/* Statistiques */}
          <section className="services-stats">
            <article className="services-stat-card">
              <div className="services-stat-icon">⚙️</div>
              <div>
                <span>Total services</span>
                <strong>{services.length}</strong>
              </div>
            </article>

            <article className="services-stat-card">
              <div className="services-stat-icon green">✓</div>
              <div>
                <span>Services actifs</span>
                <strong>{activeCount}</strong>
              </div>
            </article>

            <article className="services-stat-card">
              <div className="services-stat-icon orange">⏸</div>
              <div>
                <span>Services inactifs</span>
                <strong>{inactiveCount}</strong>
              </div>
            </article>
          </section>

          {/* Liste */}
          <section className="services-section">
            <div className="services-heading">
              <div>
                <h3>Liste des services</h3>
                <span>{filteredServices.length} résultat(s)</span>
              </div>

              <button
                className="services-add-button"
                onClick={openAddModal}
              >
                + Ajouter
              </button>
            </div>

            {success && (
              <div className="services-message success">
                {success}
              </div>
            )}

            <div className="services-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Rechercher un service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="services-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="Tous">Tous les services</option>
              <option value="Actifs">Services actifs</option>
              <option value="Inactifs">Services inactifs</option>
            </select>

            <div className="services-list">
              {filteredServices.map((service) => (
                <article
                  className="service-card"
                  key={service.id_service}
                >
                  <div className="service-card-header">
                    <div className="service-icon">⚙️</div>

                    <div className="service-card-title">
                      <h4>{service.nom_service}</h4>
                      <span
                        className={
                          service.actif
                            ? "service-status active"
                            : "service-status inactive"
                        }
                      >
                        {service.actif ? "Actif" : "Inactif"}
                      </span>
                    </div>
                  </div>

                  <p className="service-description">
                    {service.description || "Aucune description."}
                  </p>

                  <div className="service-contact">
                    <div>
                      <span>☎</span>
                      {service.telephone || "Téléphone non renseigné"}
                    </div>
                    <div>
                      <span>✉</span>
                      {service.email || "Email non renseigné"}
                    </div>
                  </div>

                  <div className="service-actions">
                    <button
                      className="service-edit-button"
                      onClick={() => openEditModal(service)}
                    >
                      Modifier
                    </button>

                    <button
                      className="service-status-button"
                      onClick={() => toggleStatus(service)}
                    >
                      {service.actif ? "Désactiver" : "Activer"}
                    </button>

                    <button
                      className="service-delete-button"
                      onClick={() => deleteService(service)}
                    >
                      Supprimer
                    </button>
                  </div>
                </article>
              ))}

              {filteredServices.length === 0 && (
                <div className="services-empty">
                  <span>⚙️</span>
                  <h3>Aucun service</h3>
                  <p>
                    Ajoutez votre premier service pour commencer
                    la gestion.
                  </p>
                  <button onClick={openAddModal}>
                    + Ajouter un service
                  </button>
                </div>
              )}
            </div>
          </section>

          {error && !showModal && <div className="services-message error">{error}</div>}
        </div>

        {/* Fenêtre d'ajout / modification */}
        {showModal && (
          <div
            className="services-modal-overlay"
            onClick={() => setShowModal(false)}
          >
            <div
              className="services-modal"
              onClick={(e) => e.stopPropagation()}
            >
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
                  onClick={() => setShowModal(false)}
                  aria-label="Fermer"
                >
                  ✕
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
                    placeholder="Description des missions du service..."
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
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    className="services-save-button"
                  >
                    {editingId !== null ? "Enregistrer" : "Ajouter"}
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

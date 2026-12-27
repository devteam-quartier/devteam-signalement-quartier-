import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "./Admin.css";
import "./Users.css";

const API_URL = "http://127.0.0.1:5000/api/users";

const roleLabels = {
  CITOYEN: "Citoyen",
  MODERATEUR: "Modérateur",
  AGENT_TECHNIQUE: "Agent technique",
  RESPONSABLE: "Responsable",
  ADMINISTRATEUR: "Administrateur",
};

const rolesDisponibles = [
  "CITOYEN",
  "MODERATEUR",
  "AGENT_TECHNIQUE",
  "RESPONSABLE",
];

function Users() {
  const [users, setUsers] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Tous");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const utilisateurConnecte = JSON.parse(
    sessionStorage.getItem("utilisateur") || "null"
  );

  const idConnecte = Number(utilisateurConnecte?.id_utilisateur);
  const token = sessionStorage.getItem("token");

  // Charger les utilisateurs
  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Session expirée. Reconnecte-toi.");
      }

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Impossible de récupérer les utilisateurs."
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Le format des données reçues est incorrect.");
      }

      setUsers(data);

      const roles = {};
      data.forEach((user) => {
        roles[user.id_utilisateur] = user.nom_role;
      });

      setSelectedRoles(roles);
    } catch (err) {
      console.error("Erreur chargement utilisateurs :", err);
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
    // Le chargement est effectué à l'ouverture de la page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fonction commune pour les requêtes API
  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const err = new Error(
        data.message || "Une erreur est survenue."
      );
      err.status = response.status;
      throw err;
    }

    return data;
  }

  // Modifier le rôle
  async function handleRoleChange(user) {
    const nouveauRole = selectedRoles[user.id_utilisateur];

    if (!nouveauRole || nouveauRole === user.nom_role) {
      return;
    }

    const confirmation = window.confirm(
      `Modifier le rôle de ${user.prenom || ""} ${user.nom || ""} en "${roleLabels[nouveauRole]}" ?`
    );

    if (!confirmation) {
      setSelectedRoles((previous) => ({
        ...previous,
        [user.id_utilisateur]: user.nom_role,
      }));
      return;
    }

    try {
      setActionLoading(user.id_utilisateur);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `${API_URL}/${user.id_utilisateur}/role`,
        {
          method: "PUT",
          body: JSON.stringify({ nom_role: nouveauRole }),
        }
      );

      setSuccess(data.message || "Rôle modifié avec succès.");
      await loadUsers();
    } catch (err) {
      setError(err.message);
      await loadUsers();
    } finally {
      setActionLoading(null);
    }
  }

  // Désactiver un compte
  async function handleDeactivate(user) {
    const confirmation = window.confirm(
      `Désactiver le compte de ${user.prenom || ""} ${user.nom || ""} ?\n\nSes données et son historique seront conservés.`
    );

    if (!confirmation) return;

    try {
      setActionLoading(user.id_utilisateur);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `${API_URL}/${user.id_utilisateur}/desactiver`,
        { method: "PATCH" }
      );

      setSuccess(data.message || "Compte désactivé.");
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  }

  // Supprimer un compte
  async function handleDelete(user) {
    const confirmation = window.confirm(
      `Supprimer définitivement le compte de ${user.prenom || ""} ${user.nom || ""} ?\n\nCette action est irréversible.`
    );

    if (!confirmation) return;

    try {
      setActionLoading(user.id_utilisateur);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `${API_URL}/${user.id_utilisateur}`,
        { method: "DELETE" }
      );

      setSuccess(data.message || "Utilisateur supprimé.");
      await loadUsers();
    } catch (err) {
      // Si des données sont liées, proposer la désactivation.
      if (
        err.status === 409 &&
        err.message.toLowerCase().includes("données liées")
      ) {
        const deactivateConfirmation = window.confirm(
          `${err.message}\n\nVeux-tu désactiver ce compte à la place ?`
        );

        if (deactivateConfirmation) {
          try {
            const data = await apiRequest(
              `${API_URL}/${user.id_utilisateur}/desactiver`,
              { method: "PATCH" }
            );

            setSuccess(data.message || "Compte désactivé.");
            await loadUsers();
          } catch (deactivateError) {
            setError(deactivateError.message);
          }
        }
      } else {
        setError(err.message);
      }
    } finally {
      setActionLoading(null);
    }
  }

  const activeUsers = users.filter(
    (user) => user.statut_compte === "ACTIF"
  ).length;

  const inactiveUsers = users.length - activeUsers;

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const fullName =
        `${user.nom || ""} ${user.prenom || ""}`.toLowerCase();

      const email = (user.email || "").toLowerCase();
      const role = user.nom_role || "";

      const matchesSearch =
        fullName.includes(term) || email.includes(term);

      const matchesRole =
        roleFilter === "Tous" || role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  return (
    <div className="admin-phone-preview">
      <div className="admin-phone-screen">
        <div className="admin-status-bar">
          <span>14:37</span>
          <span>Wi-Fi · 87%</span>
        </div>

        <div className="admin-page">
          <header className="admin-header">
            <div className="admin-header-left">
              <button
                className="admin-menu-button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Ouvrir le menu"
              >
                ☰
              </button>
              <Logo />
            </div>

            <div className="admin-profile">👤</div>
          </header>

          {menuOpen && (
            <div className="admin-menu-overlay">
              <div className="admin-menu">
                <div className="admin-menu-heading">
                  <div>
                    <strong>Espace admin</strong>
                    <small>Administration</small>
                  </div>
                  <button onClick={() => setMenuOpen(false)}>✕</button>
                </div>

                <div className="admin-menu-links">
                  <Link
                    to="/admin/users"
                    className="admin-menu-link active"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>👥</span> Utilisateurs
                  </Link>

                  <div className="admin-menu-link disabled">
                    <span>🛠</span> Services
                    <small>Bientôt</small>
                  </div>

                  <Link
                    to="/admin/categories"
                    className="admin-menu-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>🏷️</span> Catégories
                  </Link>

                  <div className="admin-menu-link disabled">
                    <span>📍</span> Quartiers
                    <small>Bientôt</small>
                  </div>

                  <div className="admin-menu-link disabled">
                    <span>📋</span> Règles
                    <small>Bientôt</small>
                  </div>

                  <div className="admin-menu-link disabled">
                    <span>⚙️</span> Paramètres
                    <small>Bientôt</small>
                  </div>

                  <div className="admin-menu-link disabled">
                    <span>📢</span> Annonces
                    <small>Bientôt</small>
                  </div>

                  <div className="admin-menu-link disabled">
                    <span>🕘</span> Audit
                    <small>Bientôt</small>
                  </div>
                </div>

                <Link to="/" className="admin-back-link">
                  ← Retour à l'accueil
                </Link>
              </div>
            </div>
          )}

          <main className="admin-content">
            <section className="admin-welcome">
              <h1>Gestion des utilisateurs</h1>
              <p>Consulte et administre les comptes de la plateforme.</p>
            </section>

            {error && (
              <div className="users-feedback error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="users-feedback success" role="status">
                {success}
              </div>
            )}

            <section className="users-stats">
              <div className="users-stat-card">
                <span>Total utilisateurs</span>
                <strong>{users.length}</strong>
              </div>

              <div className="users-stat-card">
                <span>Comptes actifs</span>
                <strong>{activeUsers}</strong>
              </div>

              <div className="users-stat-card">
                <span>Comptes désactivés</span>
                <strong>{inactiveUsers}</strong>
              </div>
            </section>

            <section className="users-section">
              <div className="admin-section-heading">
                <h2>Liste des utilisateurs</h2>
                <span>{filteredUsers.length} résultat(s)</span>
              </div>

              <input
                className="admin-search"
                type="search"
                placeholder="Rechercher par nom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="users-filter"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="Tous">Tous les rôles</option>
                {rolesDisponibles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
                <option value="ADMINISTRATEUR">
                  Administrateur
                </option>
              </select>

              <div className="users-list">
                {loading ? (
                  <div className="admin-empty">
                    Chargement des utilisateurs...
                  </div>
                ) : error && users.length === 0 ? (
                  <div className="admin-empty">
                    Impossible de charger les utilisateurs.
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="admin-empty">
                    Aucun utilisateur trouvé.
                  </div>
                ) : (
                  filteredUsers.map((user) => {
                    const fullName =
                      `${user.prenom || ""} ${user.nom || ""}`.trim();

                    const isActive = user.statut_compte === "ACTIF";
                    const isCurrentUser =
                      Number(user.id_utilisateur) === idConnecte;

                    const isBusy =
                      actionLoading === user.id_utilisateur;

                    return (
                      <article
                        className="user-card"
                        key={user.id_utilisateur}
                      >
                        <div className="user-avatar">
                          {user.photo_profil ? (
                            <img
                              src={user.photo_profil}
                              alt=""
                            />
                          ) : (
                            "👤"
                          )}
                        </div>

                        <div className="user-details">
                          <div className="user-name-row">
                            <h3>
                              {fullName || "Nom non renseigné"}
                            </h3>

                            <span
                              className={
                                isActive
                                  ? "user-status active"
                                  : "user-status inactive"
                              }
                            >
                              {user.statut_compte || "Inconnu"}
                            </span>
                          </div>

                          <p>{user.email}</p>

                          <p>
                            {user.telephone ||
                              "Téléphone non renseigné"}
                          </p>

                          <div className="user-tags">
                            <span className="user-role">
                              {roleLabels[user.nom_role] ||
                                user.nom_role ||
                                "Sans rôle"}
                            </span>
                          </div>

                          <p className="user-date">
                            Inscrit le :{" "}
                            {user.date_creation
                              ? new Date(
                                  user.date_creation
                                ).toLocaleDateString("fr-FR")
                              : "Date inconnue"}
                          </p>

                          {isCurrentUser ? (
                            <p className="users-current-user">
                              Ton compte administrateur
                            </p>
                          ) : (
                            <div className="user-actions">
                              <label>
                                Nouveau rôle
                                <select
                                  className="user-role-select"
                                  value={
                                    selectedRoles[user.id_utilisateur] ||
                                    user.nom_role
                                  }
                                  disabled={
                                    isBusy ||
                                    !isActive ||
                                    user.nom_role === "ADMINISTRATEUR"
                                  }
                                  onChange={(e) =>
                                    setSelectedRoles((previous) => ({
                                      ...previous,
                                      [user.id_utilisateur]: e.target.value,
                                    }))
                                  }
                                >
                                  {rolesDisponibles.map((role) => (
                                    <option key={role} value={role}>
                                      {roleLabels[role]}
                                    </option>
                                  ))}
                                  {user.nom_role === "ADMINISTRATEUR" && (
                                    <option value="ADMINISTRATEUR">
                                      Administrateur
                                    </option>
                                  )}
                                </select>
                              </label>

                              <button
                                className="user-action-button"
                                disabled={
                                  isBusy ||
                                  !isActive ||
                                  !selectedRoles[user.id_utilisateur] ||
                                  selectedRoles[user.id_utilisateur] ===
                                    user.nom_role ||
                                  user.nom_role === "ADMINISTRATEUR"
                                }
                                onClick={() => handleRoleChange(user)}
                              >
                                Modifier le rôle
                              </button>

                              {isActive && (
                                <button
                                  className="user-action-button warning"
                                  disabled={isBusy}
                                  onClick={() => handleDeactivate(user)}
                                >
                                  Désactiver
                                </button>
                              )}

                              <button
                                className="user-action-button danger"
                                disabled={isBusy}
                                onClick={() => handleDelete(user)}
                              >
                                Supprimer
                              </button>

                              {isBusy && (
                                <span className="users-action-loading">
                                  Traitement en cours...
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

            <div className="admin-info">
              <span>ℹ️</span>
              <p>
                Les informations affichées proviennent directement
                de la base de données Neon PostgreSQL.
              </p>
            </div>
          </main>

          <nav className="admin-bottom-nav">
            <Link to="/" className="admin-bottom-item">
              <span>⌂</span>
              <small>Accueil</small>
            </Link>

            <Link
              to="/admin/users"
              className="admin-bottom-item selected"
            >
              <span>👥</span>
              <small>Utilisateurs</small>
            </Link>

            <button
              className="admin-bottom-item"
              onClick={() => setMenuOpen(true)}
            >
              <span>☰</span>
              <small>Menu</small>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Users;
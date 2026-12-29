
import { useEffect, useMemo, useState } from "react";
import {
  UsersRound,
  UserCheck,
  UserX,
  Search,
  Pencil,
  Power,
  Play,
  Trash2,
  Info,
  LoaderCircle,
} from "lucide-react";

import "./Admin.css";
import "./Users.css";
import AdminLayout from "../layouts/AdminLayout";

const API_URL = "/api/users";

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
  "ADMINISTRATEUR"
];

function Users() {
  const [users, setUsers] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const utilisateurConnecte = JSON.parse(
    sessionStorage.getItem("utilisateur") || "null"
  );

  const idConnecte = Number(utilisateurConnecte?.id_utilisateur);
  const token = sessionStorage.getItem("token");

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
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function apiRequest(url, options = {}) {
    if (!token) {
      throw new Error("Session expirée. Reconnecte-toi.");
    }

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
      const err = new Error(data.message || "Une erreur est survenue.");
      err.status = response.status;
      throw err;
    }

    return data;
  }

  async function handleRoleChange(user) {
    const nouveauRole = selectedRoles[user.id_utilisateur];

    if (!nouveauRole || nouveauRole === user.nom_role) return;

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

  async function handleActivate(user) {
    try {
      setActionLoading(user.id_utilisateur);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `${API_URL}/${user.id_utilisateur}/activer`,
        { method: "PATCH" }
      );

      setSuccess(data.message);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  }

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
      if (
        err.status === 409 &&
        err.message.toLowerCase().includes("données liées")
      ) {
        const confirmationDeactivate = window.confirm(
          `${err.message}\n\nVeux-tu désactiver ce compte à la place ?`
        );

        if (confirmationDeactivate) {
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
    <AdminLayout>
      <div className="admin-page">
        <div className="admin-main">

          <div className="admin-breadcrumb">
            Administration / Utilisateurs
          </div>

          <section className="admin-page-heading users-page-heading">
            <div>
              <span className="admin-heading-label">GESTION</span>
              <h2>Gestion des utilisateurs</h2>
              <p>
                Consultez et administrez les comptes de la plateforme.
              </p>
            </div>
          </section>

          {error && (
            <div className="users-feedback error">
              {error}
            </div>
          )}

          {success && (
            <div className="users-feedback success">
              {success}
            </div>
          )}

          <section className="users-stats">
            <article className="users-stat-card">
              <span className="users-stat-icon">
                <UsersRound size={19} />
              </span>
              <div>
                <span>Total utilisateurs</span>
                <strong>{users.length}</strong>
              </div>
            </article>

            <article className="users-stat-card">
              <span className="users-stat-icon active-icon">
                <UserCheck size={19} />
              </span>
              <div>
                <span>Comptes actifs</span>
                <strong>{activeUsers}</strong>
              </div>
            </article>

            <article className="users-stat-card">
              <span className="users-stat-icon inactive-icon">
                <UserX size={19} />
              </span>
              <div>
                <span>Comptes désactivés</span>
                <strong>{inactiveUsers}</strong>
              </div>
            </article>
          </section>

          <section className="users-section">
            <div className="admin-list-heading">
              <h3>Liste des utilisateurs</h3>
              <span>{filteredUsers.length} résultat(s)</span>
            </div>

            <div className="users-filters">
              <div className="users-search-wrapper">
                <Search size={17} />
                <input
                  className="users-search-input"
                  type="search"
                  placeholder="Rechercher par nom ou email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="users-filter-select"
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
            </div>

            {loading ? (
              <div className="admin-empty">
                <LoaderCircle className="users-loader" size={27} />
                <h3>Chargement...</h3>
                <p>Récupération des utilisateurs.</p>
              </div>
            ) : (
              <div className="users-list">
                {filteredUsers.map((user) => {
                  const isActive = user.statut_compte === "ACTIF";
                  const isBusy =
                    actionLoading === user.id_utilisateur;
                  const isCurrentUser =
                    Number(user.id_utilisateur) === idConnecte;

                  return (
                    <article
                      className="user-card"
                      key={user.id_utilisateur}
                    >
                      <div className="user-card-header">
                        <div className="user-avatar">
                          {(user.prenom || user.nom || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="user-details">
                          <h4>
                            {user.prenom || ""} {user.nom || ""}
                          </h4>
                          <p>{user.email}</p>
                        </div>

                        <span
                          className={
                            isActive
                              ? "user-status active"
                              : "user-status inactive"
                          }
                        >
                          {isActive ? "Actif" : "Désactivé"}
                        </span>
                      </div>

                      <div className="user-card-info">
                        <div>
                          <span>Rôle</span>
                          <strong>
                            {roleLabels[user.nom_role] || user.nom_role}
                          </strong>
                        </div>

                        <div>
                          <span>Identifiant</span>
                          <strong>#{user.id_utilisateur}</strong>
                        </div>
                      </div>

                      {isCurrentUser && (
                        <div className="users-current-user">
                          Votre compte administrateur
                        </div>
                      )}

                      <div className="user-actions">
                        <div className="user-role-control">
                          <label htmlFor={`role-${user.id_utilisateur}`}>
                            Nouveau rôle
                          </label>

                          <select
                            id={`role-${user.id_utilisateur}`}
                            className="user-role-select"
                            value={
                              selectedRoles[user.id_utilisateur] ||
                              user.nom_role
                            }
                            disabled={
                              isBusy ||
                              !isActive ||
                              user.nom_role === "ADMINISTRATEUR" ||
                              isCurrentUser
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
                          </select>
                        </div>

                        <div className="user-action-buttons">
                          <button
                            type="button"
                            className="user-icon-button edit"
                            title="Modifier le rôle"
                            aria-label="Modifier le rôle"
                            disabled={
                              isBusy ||
                              !isActive ||
                              !selectedRoles[user.id_utilisateur] ||
                              selectedRoles[user.id_utilisateur] ===
                                user.nom_role ||
                              user.nom_role === "ADMINISTRATEUR" ||
                              isCurrentUser
                            }
                            onClick={() => handleRoleChange(user)}
                          >
                            <Pencil size={16} />
                          </button>

                          {isActive && !isCurrentUser && (
                            <button
                              type="button"
                              className="user-icon-button warning"
                              title="Désactiver le compte"
                              aria-label="Désactiver le compte"
                              disabled={isBusy}
                              onClick={() => handleDeactivate(user)}
                            >
                              <Power size={16} />
                            </button>
                          )}

                          {!isActive && !isCurrentUser && (
                            <button
                              type="button"
                              className="user-icon-button activate"
                              title="Réactiver le compte"
                              aria-label="Réactiver le compte"
                              disabled={isBusy}
                              onClick={() => handleActivate(user)}
                            >
                              <Play size={16} />
                            </button>
                          )}

                          {!isCurrentUser && (
                            <button
                              type="button"
                              className="user-icon-button danger"
                              title="Supprimer l'utilisateur"
                              aria-label="Supprimer l'utilisateur"
                              disabled={isBusy}
                              onClick={() => handleDelete(user)}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>

                        {isBusy && (
                          <span className="users-action-loading">
                            Traitement en cours...
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}

                {filteredUsers.length === 0 && (
                  <div className="admin-empty">
                    <UsersRound size={27} />
                    <h3>Aucun utilisateur</h3>
                    <p>
                      Aucun compte ne correspond à votre recherche.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="users-info">
            <Info size={17} />
            <p>
              Les informations affichées proviennent de la base
              de données Neon PostgreSQL.
            </p>
          </div>

        </div>
      </div>
    </AdminLayout>
  );
}

export default Users;

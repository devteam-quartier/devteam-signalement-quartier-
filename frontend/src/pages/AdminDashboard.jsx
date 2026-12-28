
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";
import "./AdminDashboard.css";
import AdminSidebar from "../components/AdminSidebar";


const menuItems = [
  { label: "Tableau de bord", path: "/admin", icon: "▦" },
  { label: "Utilisateurs", path: "/admin/users", icon: "♙" },
  { label: "Services", path: "/admin/services", icon: "▤" },
  { label: "Catégories", path: "/admin/categories", icon: "▧" },
  { label: "Quartiers", path: "/admin/districts", icon: "⌖" },
  { label: "Règles", path: "/admin/rules", icon: "⚙" },
  { label: "Annonces", path: "/admin/announcements", icon: "▣" },
  { label: "Audit", path: "/admin/audit", icon: "◷" },
  { label: "Paramètres", path: "/admin/settings", icon: "⚙" },
];

function AdminDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="admin-phone-preview">
      <div className="admin-phone-screen dashboard-screen">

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
            <small>Administration</small>
          </div>

          <div className="dashboard-admin-avatar">A</div>
        </header>

        <main className="admin-main dashboard-main">
          <div className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">ADMINISTRATION</p>
              <h2>Tableau de bord</h2>
              <p>Vue générale de la plateforme</p>
            </div>
            <div className="dashboard-date">Vue globale</div>
          </div>

          <section className="dashboard-stats">
            <article className="dashboard-stat-card">
              <div className="dashboard-stat-icon blue">♙</div>
              <span>Utilisateurs</span>
              <strong>—</strong>
              <small>Total des comptes</small>
            </article>

            <article className="dashboard-stat-card">
              <div className="dashboard-stat-icon orange">▤</div>
              <span>Signalements</span>
              <strong>—</strong>
              <small>Total des signalements</small>
            </article>

            <article className="dashboard-stat-card">
              <div className="dashboard-stat-icon green">✓</div>
              <span>Résolus</span>
              <strong>—</strong>
              <small>Signalements résolus</small>
            </article>

            <article className="dashboard-stat-card">
              <div className="dashboard-stat-icon purple">▧</div>
              <span>Services actifs</span>
              <strong>—</strong>
              <small>Services disponibles</small>
            </article>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <h3>Gestion rapide</h3>
              <span>Accès direct</span>
            </div>

            <div className="dashboard-shortcuts">
              <Link to="/admin/users" className="dashboard-shortcut">
                <span className="shortcut-icon blue">♙</span>
                <span>
                  <strong>Utilisateurs</strong>
                  <small>Gérer les comptes</small>
                </span>
                <b>›</b>
              </Link>

              <Link to="/admin/services" className="dashboard-shortcut">
                <span className="shortcut-icon orange">▤</span>
                <span>
                  <strong>Services</strong>
                  <small>Gérer les services</small>
                </span>
                <b>›</b>
              </Link>

              <Link to="/admin/categories" className="dashboard-shortcut">
                <span className="shortcut-icon green">▧</span>
                <span>
                  <strong>Catégories</strong>
                  <small>Gérer les catégories</small>
                </span>
                <b>›</b>
              </Link>
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <h3>Activité récente</h3>
            </div>

            <div className="dashboard-empty">
              <span>◷</span>
              <strong>Aucune activité à afficher</strong>
              <p>Les dernières activités apparaîtront ici.</p>
            </div>
          </section>

          <p className="dashboard-footer">
            Mon Quartier · Espace administrateur
          </p>
        </main>
         <AdminSidebar
          menuOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
            />
      </div>
    </div>
  );
}

export default AdminDashboard;


import { Link, useLocation } from "react-router-dom";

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

function AdminSidebar({ menuOpen, onClose }) {
  const location = useLocation();

  if (!menuOpen) return null;

  return (
    <div className="admin-menu-overlay" onClick={onClose}>
      <aside
        className="admin-sidebar"
        onClick={(event) => event.stopPropagation()}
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
            onClick={onClose}
            aria-label="Fermer le menu"
          >
            ✕
          </button>
        </div>

        <nav className="admin-menu">
          {menuItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/admin" &&
                location.pathname === "/administrateur");

            return (
              <Link
                key={item.path}
                to={item.path}
                className={
                  isActive
                    ? "admin-menu-item active"
                    : "admin-menu-item"
                }
                onClick={onClose}
              >
                <span className="admin-menu-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          MON QUARTIER © 2026
        </div>
      </aside>
    </div>
  );
}

export default AdminSidebar;

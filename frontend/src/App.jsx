import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Visitor from "./pages/Visitor";
import Home from "./pages/Home";
import Map from "./pages/Map";
import CreateReport from "./pages/CreateReport";
import MyReports from "./pages/MyReports";
import Notifications from "./pages/Notifications";
import ReportDetails from "./pages/ReportDetails";
import Profile from "./pages/Profile";

// Espace agent technique
import AgentDashboard from "./pages/AgentDashboard";
import NotificationsAgent from "./pages/agent/Notifications";

// Espace administrateur
import Admin from "./pages/Admin";
import Users from "./pages/Users";
import Services from "./pages/Services";
import AdminDashboard from "./pages/AdminDashboard";
import Quartiers from "./pages/Quartiers";
import AdminProfile from "./pages/AdminProfile";
import ProtectedRoute from "./components/ProtectedRoute";

// Espace Responsable
import ResponsableLayout from "./layouts/ResponsableLayout";
import Dashboard from "./pages/responsable/Dashboard";
import Demandes from "./pages/responsable/Demandes";
import Affectation from "./pages/responsable/Affectation";
import Suivi from "./pages/responsable/Suivi";
import Statistiques from "./pages/responsable/Statistiques";
import Detail from "./pages/responsable/Detail";
import NotificationsResponsable from "./pages/responsable/Notifications";

// Espace modérateur
import ModerationLayout from "./layouts/ModerationLayout";
import TableauDeBord from "./pages/moderation/TableauDeBord";
import FileModeration from "./pages/moderation/FileModeration";
import Verification from "./pages/moderation/Verification";
import Photos from "./pages/moderation/Photos";
import Commentaires from "./pages/moderation/Commentaires";
import ContenusSignales from "./pages/moderation/ContenusSignales";
import Doublons from "./pages/moderation/Doublons";
import Historique from "./pages/moderation/Historique";
import NotificationsModeration from "./pages/moderation/Notifications";
import MonProfil from "./pages/moderation/MonProfil";

function PageRole({ role }) {
  return (
    <main style={{ padding: "40px", textAlign: "center" }}>
      <h1>Bienvenue dans votre espace {role}</h1>
      <p>
        Cette page sera développée par le membre responsable de ce rôle.
      </p>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>

          {/* Pages publiques */}
          <Route path="/" element={<Navigate to="/visitor" replace />} />
          <Route path="/visitor" element={<Visitor />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/map" element={<Map />} />

          <Route path="/administrateur" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><Users /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><Services /></ProtectedRoute>} />
          <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><Admin /></ProtectedRoute>} />
          <Route path="/admin/districts" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><Quartiers /></ProtectedRoute>} />

          <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}><AdminProfile /></ProtectedRoute>} />

          {/* Espace citoyen */}
          <Route
            path="/home"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports/new"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <CreateReport />
              </ProtectedRoute>
            }
          />

          <Route
            path="/create-report"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <CreateReport />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-reports"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <MyReports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports/:id"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <ReportDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["CITOYEN"]}>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Espace Responsable */}
          <Route
            path="/responsable"
            element={
              <ProtectedRoute allowedRoles={["RESPONSABLE"]}>
                <ResponsableLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="demandes" element={<Demandes />} />
            <Route path="demandes/:id" element={<Affectation />} />
            <Route path="signalements/:id" element={<Detail />} />
            <Route path="suivi" element={<Suivi />} />
            <Route path="statistiques" element={<Statistiques />} />
            <Route path="notifications" element={<NotificationsResponsable />} />
            <Route path="profil" element={<MonProfil role="responsable" />} />
          </Route>

          {/* Espace modérateur */}
          <Route
            path="/moderateur"
            element={
              <ProtectedRoute allowedRoles={["MODERATEUR"]}>
                <ModerationLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TableauDeBord />} />
            <Route path="file" element={<FileModeration />} />
            <Route path="signalements/:id" element={<Verification />} />
            <Route path="photos" element={<Photos />} />
            <Route path="commentaires" element={<Commentaires />} />
            <Route path="contenus-signales" element={<ContenusSignales />} />
            <Route path="doublons" element={<Doublons />} />
            <Route path="historique" element={<Historique />} />
            <Route path="notifications" element={<NotificationsModeration />} />
            <Route path="profil" element={<MonProfil />} />
          </Route>

          {/* Espace agent technique */}
          <Route
            path="/agent-technique"
            element={
              <ProtectedRoute allowedRoles={["AGENT_TECHNIQUE"]}>
                <AgentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent-notifications"
            element={
              <ProtectedRoute allowedRoles={["AGENT_TECHNIQUE"]}>
                <NotificationsAgent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent-profil"
            element={
              <ProtectedRoute allowedRoles={["AGENT_TECHNIQUE"]}>
                <Profile espaceAgent={true} />
              </ProtectedRoute>
            }
          />

          {/* Route inconnue */}
          <Route
            path="*"
            element={<Navigate to="/visitor" replace />}
          />

        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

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
import Admin from "./pages/Admin";
import Users from "./pages/Users";
import Services from "./pages/Services";
import AdminDashboard from "./pages/AdminDashboard";
import Quartiers from "./pages/Quartiers";
import AdminProfile from "./pages/AdminProfile";

import ProtectedRoute from "./components/ProtectedRoute";

import Profile from "./pages/Profile";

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

          {/* Espace modérateur */}
          <Route
            path="/moderateur"
            element={
              <ProtectedRoute allowedRoles={["MODERATEUR"]}>
                <PageRole role="modérateur" />
              </ProtectedRoute>
            }
          />

          {/* Espace agent technique */}
          <Route
            path="/agent-technique"
            element={
              <ProtectedRoute allowedRoles={["AGENT_TECHNIQUE"]}>
                <PageRole role="agent technique" />
              </ProtectedRoute>
            }
          />

          {/* Espace responsable */}
          <Route
            path="/responsable"
            element={
              <ProtectedRoute allowedRoles={["RESPONSABLE"]}>
                <PageRole role="responsable" />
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

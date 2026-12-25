
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Visitor from "./pages/Visitor";
import Home from "./pages/Home";
import Map from "./pages/Map";
import CreateReport from "./pages/CreateReport";
import MyReports from "./pages/MyReports";
import Dashboard from "./pages/Dashboard";
import Notifications from "./pages/Notifications";
import ReportDetails from "./pages/ReportDetails";

import ProtectedRoute from "./components/ProtectedRoute";

// Pages temporaires pour les autres rôles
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
      <Routes>
        {/* Pages publiques */}
        <Route path="/" element={<Navigate to="/visitor" replace />} />
        <Route path="/visitor" element={<Visitor />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/map" element={<Map />} />

        {/* Espace citoyen protégé */}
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
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["CITOYEN"]}>
              <Dashboard />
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

        {/* Espace administrateur */}
        <Route
          path="/administrateur"
          element={
            <ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}>
              <PageRole role="administrateur" />
            </ProtectedRoute>
          }
        />

        {/* Route inconnue */}
        <Route
          path="*"
          element={<Navigate to="/visitor" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

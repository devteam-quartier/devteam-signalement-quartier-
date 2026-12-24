
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Visitor from "./pages/Visitor";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages temporaires en attendant les interfaces des membres de l'équipe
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

        {/* Espace citoyen protégé */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["CITOYEN"]}>
              <PageRole role="citoyen" />
            </ProtectedRoute>
          }
        />

        {/* Espace modérateur protégé */}
        <Route
          path="/moderateur"
          element={
            <ProtectedRoute allowedRoles={["MODERATEUR"]}>
              <PageRole role="modérateur" />
            </ProtectedRoute>
          }
        />

        {/* Espace agent technique protégé */}
        <Route
          path="/agent-technique"
          element={
            <ProtectedRoute allowedRoles={["AGENT_TECHNIQUE"]}>
              <PageRole role="agent technique" />
            </ProtectedRoute>
          }
        />

        {/* Espace responsable protégé */}
        <Route
          path="/responsable"
          element={
            <ProtectedRoute allowedRoles={["RESPONSABLE"]}>
              <PageRole role="responsable" />
            </ProtectedRoute>
          }
        />

        {/* Espace administrateur protégé */}
        <Route
          path="/administrateur"
          element={
            <ProtectedRoute allowedRoles={["ADMINISTRATEUR"]}>
              <PageRole role="administrateur" />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/visitor" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

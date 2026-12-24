
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const routesParRole = {
  CITOYEN: "/home",
  MODERATEUR: "/moderateur",
  AGENT_TECHNIQUE: "/agent-technique",
  RESPONSABLE: "/responsable",
  ADMINISTRATEUR: "/administrateur"
};

function ProtectedRoute({ allowedRoles, children }) {
  const [status, setStatus] = useState("loading");
  const [utilisateur, setUtilisateur] = useState(null);

  useEffect(() => {
    let actif = true;

    const verifierSession = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("utilisateur");
            if (actif) setStatus("unauthenticated");
          } else {
            if (actif) setStatus("error");
          }
          return;
        }

        if (!actif) return;

        setUtilisateur(data.utilisateur);

        sessionStorage.setItem(
          "utilisateur",
          JSON.stringify(data.utilisateur)
        );

        setStatus("authenticated");

      } catch (error) {
        if (actif) setStatus("error");
      }
    };

    verifierSession();

    return () => {
      actif = false;
    };
  }, []);

  if (status === "loading") {
    return <p>Vérification de votre session...</p>;
  }

  if (status === "error") {
    return (
      <main style={{ padding: "40px", textAlign: "center" }}>
        <h2>Impossible de vérifier votre session</h2>
        <p>Vérifiez que le serveur fonctionne, puis actualisez la page.</p>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(utilisateur.nom_role)) {
    const route = routesParRole[utilisateur.nom_role] || "/visitor";
    return <Navigate to={route} replace />;
  }

  return children;
}

export default ProtectedRoute;

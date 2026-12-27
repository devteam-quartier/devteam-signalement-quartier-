
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../services/api";

const routesParRole = {
  CITOYEN: "/home",
  MODERATEUR: "/moderateur",
  AGENT_TECHNIQUE: "/agent-technique",
  RESPONSABLE: "/responsable",
  ADMINISTRATEUR: "/administrateur",
};

function ProtectedRoute({ allowedRoles, children }) {
  const [status, setStatus] = useState("loading");
  const [utilisateur, setUtilisateur] = useState(null);

  useEffect(() => {
    let actif = true;

    const verifierSession = async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        if (actif) setStatus("unauthenticated");
        return;
      }

      try {
        const response = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!actif) return;

        const utilisateurConnecte = response.data.utilisateur;

        if (!utilisateurConnecte?.nom_role) {
          throw new Error("Informations utilisateur invalides.");
        }

        setUtilisateur(utilisateurConnecte);

        sessionStorage.setItem(
          "utilisateur",
          JSON.stringify(utilisateurConnecte)
        );

        setStatus("authenticated");
      } catch (error) {
        if (!actif) return;

        if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("utilisateur");
          setStatus("unauthenticated");
        } else {
          setStatus("error");
        }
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
        <p>
          Vérifiez que le serveur fonctionne, puis actualisez la page.
        </p>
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

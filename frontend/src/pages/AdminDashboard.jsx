
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Tags, MapPin, Building2 } from "lucide-react";
import AdminLayout from "../layouts/AdminLayout";
import api from "../services/api";

export default function AdminDashboard() {
  const [data, setData] = useState({});
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const u = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");

  useEffect(() => {
    ["users", "categories", "quartiers", "services"].forEach(async (cle) => {
      try {
        const { data: d } = await api.get(`/${cle}`);
        setData((p) => ({
          ...p,
          [cle]: Array.isArray(d) ? d : d[cle] || [],
        }));
      } catch {
        setErreur(
          "Certaines données n'ont pas pu être chargées. Vérifiez le serveur puis actualisez la page."
        );
      }
    });
  }, []);

  const liste = (data.users || [])
    .filter((x) =>
      `${x.prenom} ${x.nom} ${x.email}`
        .toLowerCase()
        .includes(recherche.toLowerCase())
    )
    .slice(0, 6);

  return (
    <AdminLayout recherche={recherche} onRecherche={setRecherche}>
      <section className="adm-accueil">
        <div>
          <h1>Bonjour {u.prenom} 👋</h1>
          <p>Voici la vue générale de la plateforme</p>
        </div>
        <Link className="adm-bouton" to="/admin/users">
          Gérer les utilisateurs
        </Link>
      </section>

      <div className="adm-cartes">
        {[
          ["users", "Utilisateurs", Users, "users"],
          ["categories", "Catégories", Tags, "categories"],
          ["quartiers", "Quartiers", MapPin, "districts"],
          ["services", "Services", Building2, "services"],
        ].map(([cle, nom, Icone, page]) => (
          <Link key={cle} to={`/admin/${page}`}>
            <Icone />
            <span>
              <b>{data[cle]?.length ?? "—"}</b>
              {nom}
            </span>
          </Link>
        ))}
      </div>

      {erreur && <p role="alert">{erreur}</p>}

      <section className="adm-liste">
        <h2>Derniers comptes inscrits</h2>

        {liste.map((x) => (
          <div className="adm-ligne" key={x.id_utilisateur}>
            <div>
              <strong>{x.prenom} {x.nom}</strong>
              <small>{x.email}</small>
            </div>
            <em>{x.nom_role}</em>
            <Link to="/admin/users">Gérer</Link>
          </div>
        ))}

        {data.users && !liste.length && <p>Aucun compte trouvé.</p>}
      </section>

      <section className="adm-liste">
        <h2>Services disponibles</h2>

        {(data.services || []).length > 0 ? (
          data.services.map((service) => (
            <div className="adm-ligne" key={service.id_service}>
              <div>
                <strong>{service.nom_service}</strong>
                <small>{service.email || "Aucun email renseigné"}</small>
              </div>
              <em>{service.actif ? "Actif" : "Inactif"}</em>
              <Link to="/admin/services">Gérer</Link>
            </div>
          ))
        ) : (
          data.services && <p>Aucun service enregistré.</p>
        )}
      </section>
    </AdminLayout>
  );
}

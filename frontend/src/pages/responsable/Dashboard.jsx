import { Link } from "react-router-dom";
import ListeSignalements from "../../components/responsable/ListeSignalements";
import { Stats } from "../../components/moderation/UI";
import useSignalements from "../../hooks/useSignalements";

export default function Dashboard() {
  const liste = useSignalements();
  const user = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");
  if (!liste) return <p className="mod-vide">Chargement…</p>;
  if (liste.erreur) return <p className="mod-message erreur" role="alert">Impossible de charger les signalements. Actualisez la page.</p>;
  const nb = (...statuts) => liste.filter((x) => statuts.includes(x.statut)).length;

  return (
    <>
      <header className="mod-entete mod-bandeau">
        <div>
          <h1>Bonjour {user.prenom} 👋</h1>
          <p>Voici l’activité des interventions aujourd’hui</p>
        </div>
        <Link className="mod-btn principal" to="/responsable/demandes">Voir les demandes à affecter</Link>
      </header>

      <Stats items={[
        ["En attente", nb("VALIDE"), "orange", "horloge"],
        ["En cours", nb("PRIS_EN_CHARGE", "EN_COURS"), "bleu", "activite"],
        ["Terminés", nb("RESOLU"), "vert", "bouclier"]
      ]} />
      <section className="mod-carte">
        <h2>Signalements validés à affecter</h2>
        <ListeSignalements liste={liste.filter((x) => x.statut === "VALIDE")} vide="Tout est affecté pour le moment." />
      </section>
      <section className="mod-carte">
        <h2>Statut des signalements affectés</h2>
        <ListeSignalements liste={liste.filter((x) => x.statut !== "VALIDE")} vide="Aucun signalement affecté." />
      </section>
    </>
  );
}

import ListeSignalements from "../../components/responsable/ListeSignalements";
import useSignalements from "../../hooks/useSignalements";

export default function Dashboard() {
  const liste = useSignalements();
  if (!liste) return <p>Chargement...</p>;
  if (liste.erreur) return <p className="resp-info">Impossible de charger les signalements. Actualisez la page.</p>;
  const nb = (...statuts) => liste.filter((x) => statuts.includes(x.statut)).length;
  return (
    <>
      <div className="resp-chiffres">
        <div><b>{nb("VALIDE")}</b>En attente</div>
        <div><b>{nb("PRIS_EN_CHARGE", "EN_COURS")}</b>En cours</div>
        <div><b>{nb("RESOLU")}</b>Terminés</div>
      </div>
      <h2>Signalements validés à affecter</h2>
      <ListeSignalements liste={liste.filter((x) => x.statut === "VALIDE")} vide="Tout est affecté pour le moment." />
      <h2>Statut des signalements affectés</h2>
      <ListeSignalements liste={liste.filter((x) => x.statut !== "VALIDE")} vide="Aucun signalement affecté." />
    </>
  );
}


import api from "./api";

const token = () => sessionStorage.getItem("token");
const config = () => ({
  headers: { Authorization: `Bearer ${token()}` }
});

const dateCourte = (value) => value ? String(value).slice(0, 10) : "";

const nomAgent = (x) =>
  [x.agent_prenom, x.agent_nom].filter(Boolean).join(" ");

function normaliserSignalement(x) {
  return {
    ...x,
    id: x.id_signalement,
    categorie: x.nom_categorie || "Non classée",
    quartier: x.nom_quartier || x.adresse || "Non précisé",
    date: dateCourte(x.date_creation),
    service: x.nom_service || "",
    agent: nomAgent(x),
    priorite: x.priorite || "",
    delai: dateCourte(x.delai_cible),
    fin: x.date_fin || "",
    photo: x.photo_url || "",
    historique: [],
    enRetard:
      Boolean(x.en_retard) ||
      Boolean(
        x.delai_cible &&
        new Date(x.delai_cible) < new Date() &&
        x.statut !== "RESOLU"
      ),
  };
}

export const PRIORITES = ["BASSE", "MOYENNE", "HAUTE", "URGENTE"];

export async function listerSignalements() {
  const { data } = await api.get(
    "/responsable/signalements",
    config()
  );

  return (data.signalements || []).map(normaliserSignalement);
}

export async function listerServices() {
  const { data } = await api.get("/responsable/services", config());
  return data.services || [];
}

export async function affecter(id, { id_service, priorite, delai }) {
  const { data } = await api.post(
    `/responsable/signalements/${id}/affecter`,
    {
      id_service: Number(id_service),
      priorite,
      delai_cible: delai || null,
    },
    config()
  );

  return data;
}

export async function listerNotifications() {
  const { data } = await api.get(
    "/responsable/notifications",
    config()
  );

  return (data.notifications || []).map((n) => ({
    id: n.id_notification,
    idSignalement: n.id_signalement,
    message: n.message,
    date: dateCourte(n.date_envoi),
    lu: n.lu,
  }));
}

export async function marquerLues(ids) {
  await api.patch(
    "/responsable/notifications/lues",
    ids?.length ? { ids } : {},
    config()
  );
}

export async function listerStatistiques() {
  const { data } = await api.get(
    "/responsable/statistiques",
    config()
  );

  return data.statistiques || {};
}

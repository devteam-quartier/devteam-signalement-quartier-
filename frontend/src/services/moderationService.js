import api from "./api";

export const lire = (chemin) => api.get(`/moderation${chemin}`).then((r) => r.data);
export const envoyer = (chemin, donnees) => api.post(`/moderation${chemin}`, donnees);
export const modifier = (chemin) => api.patch(`/moderation${chemin}`);

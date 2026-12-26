
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Ajouter automatiquement le token JWT aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

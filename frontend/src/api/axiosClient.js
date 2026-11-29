import axios from "axios";

// Mode démo : VITE_MOCK=true dans .env.local remplace le serveur par des données fictives
// (voir src/mock). Sans cette variable, toutes les requêtes partent vers le backend Laravel.
const MODE_DEMO = import.meta.env.VITE_MOCK === "true";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000/api",
  headers: { Accept: "application/json" },
  ...(MODE_DEMO ? { adapter: (config) => import("../mock/adaptateur.js").then((m) => m.adaptateurDemo(config)) } : {}),
});

// Ajoute le token de l'utilisateur connecté à chaque requête
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosClient;

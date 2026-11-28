import axiosClient from "./axiosClient";

export const creerReunion = (donnees) => axiosClient.post("/reunions", donnees).then((r) => r.data.data);
export const mesReunions = () => axiosClient.get("/mes-reunions").then((r) => r.data.data ?? []);
export const annulerReunion = (id) => axiosClient.delete(`/reunions/${id}`);

export const listerReunionsAdmin = () => axiosClient.get("/admin/reunions").then((r) => r.data.data ?? []);
export const changerStatutReunion = (id, statut) =>
  axiosClient.patch(`/admin/reunions/${id}/statut`, { statut }).then((r) => r.data.data);

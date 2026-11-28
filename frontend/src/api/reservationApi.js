import axiosClient from "./axiosClient";

export const creerReservation = (donnees) => axiosClient.post("/reservations", donnees).then((r) => r.data.data);
export const mesReservations = () => axiosClient.get("/mes-reservations").then((r) => r.data.data ?? []);
export const annulerReservation = (id) => axiosClient.delete(`/reservations/${id}`);

export const listerReservationsAdmin = () => axiosClient.get("/admin/reservations").then((r) => r.data.data ?? []);
export const changerStatutReservation = (id, statut) =>
  axiosClient.patch(`/admin/reservations/${id}/statut`, { statut }).then((r) => r.data.data);

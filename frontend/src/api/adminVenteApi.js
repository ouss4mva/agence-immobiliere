import axiosClient from "./axiosClient";

const base = "/admin/ventes";

export const listerVentes = () => axiosClient.get(base).then((r) => r.data.data ?? []);
export const lireVente = (id) => axiosClient.get(`${base}/${id}`).then((r) => r.data.data);
export const creerVente = (donnees) => axiosClient.post(base, donnees).then((r) => r.data.data);
export const modifierVente = (id, donnees) => axiosClient.put(`${base}/${id}`, donnees).then((r) => r.data.data);
export const changerStatutVente = (id, statut) =>
  axiosClient.patch(`${base}/${id}/statut`, { statut }).then((r) => r.data.data);
export const supprimerVente = (id) => axiosClient.delete(`${base}/${id}`);

// Photos : même API que pour les locations (générique par bien)
export const ajouterPhotos = (bienId, fichiers) => {
  const formData = new FormData();
  fichiers.forEach((f) => formData.append("photos[]", f));
  return axiosClient.post(`/admin/biens/${bienId}/photos`, formData).then((r) => r.data.data);
};
export const definirPhotoPrincipale = (id) => axiosClient.patch(`/admin/photos/${id}/principale`).then((r) => r.data.data);
export const supprimerPhoto = (id) => axiosClient.delete(`/admin/photos/${id}`).then((r) => r.data.data);

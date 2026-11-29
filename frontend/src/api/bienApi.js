import axiosClient from "./axiosClient";

// Transforme un bien de l'API Laravel en données pour BienCard
export const versCarte = (bien) => {
  const photo = bien.photos?.find((p) => p.est_principale) ?? bien.photos?.[0];
  return {
    id: bien.id,
    titre: bien.titre,
    prix: Number(bien.prix),
    unite: bien.unite_prix,
    surface: bien.surface_m2 ? Number(bien.surface_m2) : null,
    image: photo?.url,
    nbPhotos: bien.photos?.length ?? 0,
    coupDeCoeur: Boolean(bien.est_vedette),
    operation: bien.type_operation,
    duree: bien.duree_location ?? null,
    ville: bien.ville?.nom ?? null,
    villeId: bien.ville_id ?? null,
    type: bien.type_bien?.libelle ?? null,
    chambres: bien.nb_chambres ?? null,
    bains: bien.nb_salles_bain ?? null,
  };
};

export const getBiens = (filtres = {}) =>
  axiosClient
    .get("/biens", { params: filtres })
    .then((r) => (r.data.data ?? []).map(versCarte))
    .catch(() => []);

export const getBiensAccueil = (operation) => getBiens({ type_operation: operation, par_page: 12 });

// Nombre de biens disponibles (toutes opérations, locations, ventes) : lit le total de la pagination
export const getResume = async () => {
  const total = (params) =>
    axiosClient
      .get("/biens", { params: { ...params, par_page: 1 } })
      .then((r) => r.data.meta?.total ?? 0)
      .catch(() => 0);
  const [locations, ventes] = await Promise.all([total({ type_operation: "LOCATION" }), total({ type_operation: "VENTE" })]);
  return { locations, ventes, total: locations + ventes };
};

// Tous les résultats d'une recherche (toutes les pages, 10 pages de 48 au maximum).
// Lance une erreur si le serveur ne répond pas : la page affiche alors un message.
const PAR_PAGE = 48;
export const getTousLesBiens = async (filtres = {}) => {
  const lire = (page) => axiosClient.get("/biens", { params: { ...filtres, par_page: PAR_PAGE, page } });
  const premiere = await lire(1);
  const derniere = Math.min(premiere.data.meta?.last_page ?? 1, 10);
  const suivantes = await Promise.all(Array.from({ length: derniere - 1 }, (_, i) => lire(i + 2)));
  return [premiere, ...suivantes].flatMap((r) => r.data.data ?? []).map(versCarte);
};

// Détail complet d'un bien (pour la page bien)
export const getBien = (id) => axiosClient.get(`/biens/${id}`).then((r) => r.data.data);

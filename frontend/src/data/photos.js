// Photos de remplacement : quand un bien n'a pas (encore) de photo, ou que sa photo ne se charge
// pas, on affiche des photos réelles d'un bien du même type (fichiers du dossier public/photos).
const chemin = (nom) => `/photos/${nom}.jpg`;

const PAR_TYPE = {
  villa: ["ds-217-frontal", "ds-126-frontal", "ds-150-frontal", "ds-217-kitchen", "ds-217-bedroom"],
  maison: ["ds-186-frontal", "ds-185-frontal", "ds-87-frontal", "ds-186-kitchen", "ds-186-bedroom"],
  appartement: ["ds-256-frontal", "ds-224-frontal", "ds-256-kitchen", "ds-256-bedroom", "ds-185-bedroom"],
  studio: ["ds-34-bedroom", "ds-269-bedroom", "ds-24-bedroom", "ds-34-kitchen", "ds-34-bathroom"],
  riad: ["ds-8-frontal", "ds-29-frontal", "ds-25-frontal", "ds-8-kitchen", "ds-29-bedroom"],
  terrain: ["ds-396-frontal", "ds-262-frontal", "ds-22-frontal"],
  "local commercial": ["ds-24-frontal", "ds-24-kitchen", "ds-110-frontal"],
  bureau: ["ds-110-frontal", "ds-34-kitchen", "ds-110-kitchen"],
};
const DEFAUT = ["ds-217-frontal", "ds-186-frontal", "ds-256-frontal"];

// Série de photos (jusqu'à `nombre`) pour un type de bien ; `graine` décale le point de départ
// afin que deux biens du même type n'aient pas exactement les mêmes photos.
export function photosPourType(type, graine = 1, nombre = 4) {
  const liste = PAR_TYPE[String(type ?? "").toLowerCase()] ?? DEFAUT;
  const depart = Math.abs(graine) % liste.length;
  return Array.from({ length: Math.min(nombre, liste.length) }, (_, i) => chemin(liste[(depart + i) % liste.length]));
}

export const PHOTO_HERO = chemin("ds-126-frontal");
export const PHOTO_CONNEXION = chemin("ds-217-frontal");
export const photoLocale = chemin;

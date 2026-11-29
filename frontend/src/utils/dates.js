const JOURS = 86400000;

// "2026-11-28" -> "28 nov. 2026"
export const formatDate = (iso) =>
  iso ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "";

// "2026-11-28T14:30:00+00:00" -> "28 nov. 2026 à 14:30"
export const formatDateHeure = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(d);
  const heure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(d);
  return `${date} à ${heure}`;
};

// Date du jour au format AAAA-MM-JJ (valeur attendue par <input type="date">)
export const aujourdhui = () => new Date().toISOString().split("T")[0];

export const ajouterJours = (iso, n) => new Date(new Date(iso).getTime() + n * JOURS).toISOString().split("T")[0];
export const joursEntre = (debut, fin) => Math.round((new Date(fin) - new Date(debut)) / JOURS);

export const debutDuMois = (date, decalage = 0) => new Date(date.getFullYear(), date.getMonth() + decalage, 1);
export const nomDuMois = (date) => new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date).replace(".", "");
export const moisComplet = (date) => new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(date);

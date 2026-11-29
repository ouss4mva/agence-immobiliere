const UNITES = { NUIT: "/ nuit", SEMAINE: "/ semaine", MOIS: "/ mois" };

export const formatMontant = (prix) => new Intl.NumberFormat("fr-FR").format(prix);
export const libelleUnite = (unite) => UNITES[unite] ?? "";

// formatPrix(1215, "NUIT") -> "DH 1 215 / nuit"   |   formatPrix(1250000) -> "DH 1 250 000"
export function formatPrix(prix, unite) {
  return `DH ${formatMontant(prix)}${unite ? " " + UNITES[unite] : ""}`;
}

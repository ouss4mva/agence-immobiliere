import { joursEntre } from "./dates";

export const libelleOperation = (operation) => (operation === "VENTE" ? "À vendre" : "À louer");

export const LIBELLES_DUREE = { COURT_TERME: "Courte durée", LONG_TERME: "Longue durée" };

// Même règle que le backend (ReservationController::calculerPrixTotal)
export function estimerPrixTotal(bien, debut, fin) {
  const nuits = Math.max(1, joursEntre(debut, fin));
  const prix = Number(bien.prix);
  switch (bien.unite_prix) {
    case "SEMAINE": return Math.ceil(nuits / 7) * prix;
    case "MOIS": return Math.ceil(nuits / 30) * prix;
    default: return nuits * prix;
  }
}

// Prix ramené au mois pour comparer des locations entre elles (tri par prix)
export function prixComparable(bien) {
  switch (bien.unite) {
    case "NUIT": return bien.prix * 30;
    case "SEMAINE": return (bien.prix * 30) / 7;
    default: return bien.prix;
  }
}

export const pluriel = (n, singulier, plurielForme) => `${n} ${n > 1 ? plurielForme ?? singulier + "s" : singulier}`;

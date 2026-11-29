// Données fictives du mode démo (VITE_MOCK=true). Elles suivent exactement les formats
// renvoyés par l'API Laravel (BienResource, ReservationResource, UserResource...).
// Les 10 premiers biens sont ceux de backend/database/seeders/BienSeeder.php.
import { GALERIES } from "./galeries";

const jour = (decalage) => {
  const d = new Date();
  d.setDate(d.getDate() + decalage);
  return d.toISOString().split("T")[0];
};

const REGIONS_VILLES = [
  ["Tanger-Tétouan-Al Hoceïma", ["Tanger", "Tétouan", "Al Hoceïma"]],
  ["L'Oriental", ["Oujda", "Nador"]],
  ["Fès-Meknès", ["Fès", "Meknès"]],
  ["Rabat-Salé-Kénitra", ["Rabat", "Salé", "Kénitra", "Témara"]],
  ["Béni Mellal-Khénifra", ["Béni Mellal"]],
  ["Casablanca-Settat", ["Casablanca", "Mohammedia", "El Jadida", "Settat"]],
  ["Marrakech-Safi", ["Marrakech", "Safi", "Essaouira"]],
  ["Drâa-Tafilalet", ["Errachidia", "Ouarzazate"]],
  ["Souss-Massa", ["Agadir", "Tiznit"]],
  ["Guelmim-Oued Noun", ["Guelmim"]],
  ["Laâyoune-Sakia El Hamra", ["Laâyoune"]],
  ["Dakhla-Oued Ed-Dahab", ["Dakhla"]],
];

export const regions = REGIONS_VILLES.map(([nom], i) => ({ id: i + 1, nom }));

export const villes = (() => {
  let id = 0;
  return REGIONS_VILLES.flatMap(([, noms], i) => noms.map((nom) => ({ id: ++id, nom, region_id: i + 1 })));
})();

export const types = ["Appartement", "Villa", "Maison", "Studio", "Riad", "Terrain", "Local commercial", "Bureau"].map(
  (libelle, i) => ({ id: i + 1, libelle })
);

const idVille = (nom) => villes.find((v) => v.nom === nom).id;
const idType = (libelle) => types.find((t) => t.libelle === libelle).id;

const L = (titre, ville, type, duree, unite, prix, chambres, bains, surface, vedette, statut = "DISPONIBLE") => ({
  titre, ville, type, operation: "LOCATION", duree, unite, prix, chambres, bains, surface, vedette, statut,
});
const V = (titre, ville, type, prix, chambres, bains, surface, vedette, statut = "DISPONIBLE") => ({
  titre, ville, type, operation: "VENTE", duree: null, unite: null, prix, chambres, bains, surface, vedette, statut,
});

const BIENS_BRUTS = [
  // ----- Locations (BienSeeder) -----
  L("Studio cosy près de la plage", "Tanger", "Studio", "COURT_TERME", "NUIT", 450, 1, 1, 35, true),
  L("Appartement moderne centre-ville", "Casablanca", "Appartement", "LONG_TERME", "MOIS", 6500, 2, 1, 75, true),
  L("Riad traditionnel avec patio", "Marrakech", "Riad", "COURT_TERME", "SEMAINE", 3800, 3, 2, 150, false),
  L("Villa avec piscine", "Agadir", "Villa", "COURT_TERME", "SEMAINE", 9000, 4, 3, 220, true),
  L("Appartement meublé proche université", "Rabat", "Appartement", "LONG_TERME", "MOIS", 4200, 1, 1, 45, false),
  // ----- Ventes (BienSeeder) -----
  V("Villa de luxe avec vue sur mer", "Tanger", "Villa", 3500000, 5, 4, 320, true),
  V("Appartement familial lumineux", "Casablanca", "Appartement", 1250000, 3, 2, 110, true),
  V("Maison avec jardin", "Meknès", "Maison", 980000, 4, 2, 180, false),
  V("Terrain constructible", "Essaouira", "Terrain", 650000, null, null, 500, false),
  V("Local commercial bien placé", "Fès", "Local commercial", 820000, null, 1, 90, false),
  // ----- Biens supplémentaires pour la démonstration -----
  L("Appartement rénové à la médina", "Fès", "Appartement", "LONG_TERME", "MOIS", 3800, 2, 1, 68, false),
  L("Villa familiale avec jardin", "Rabat", "Villa", "LONG_TERME", "MOIS", 14000, 4, 3, 260, true),
  L("Studio meublé hypercentre", "Casablanca", "Studio", "COURT_TERME", "NUIT", 380, 1, 1, 30, false),
  L("Bureau lumineux en étage élevé", "Casablanca", "Bureau", "LONG_TERME", "MOIS", 8500, null, 1, 85, false),
  L("Riad avec terrasse et vue sur l'Atlas", "Marrakech", "Riad", "COURT_TERME", "NUIT", 1200, 4, 3, 190, true, "LOUE"),
  V("Riad à restaurer dans la médina", "Fès", "Riad", 1650000, 5, 3, 210, true),
  V("Villa contemporaine avec piscine", "Marrakech", "Villa", 4200000, 5, 4, 380, false),
  V("Appartement vue océan", "Agadir", "Appartement", 1480000, 3, 2, 125, false, "RESERVE"),
  V("Appartement neuf en résidence fermée", "Rabat", "Appartement", 1890000, 3, 2, 118, false),
  V("Maison de ville à Essaouira", "Essaouira", "Maison", 1150000, 3, 2, 140, false, "VENDU"),
];

export const construireBien = (brut, id) => ({
  id,
  titre: brut.titre,
  description: `Bel et spacieux bien situé à ${brut.ville}, proche des commodités.`,
  adresse: "Centre-ville",
  surface_m2: brut.surface,
  nb_chambres: brut.chambres,
  nb_salles_bain: brut.bains,
  type_operation: brut.operation,
  duree_location: brut.duree,
  prix: brut.prix,
  unite_prix: brut.unite,
  statut: brut.statut,
  est_vedette: brut.vedette,
  type_bien_id: idType(brut.type),
  ville_id: idVille(brut.ville),
  type_bien: { id: idType(brut.type), libelle: brut.type },
  ville: { id: idVille(brut.ville), nom: brut.ville, region_id: villes.find((v) => v.nom === brut.ville).region_id },
  photos: (GALERIES[id] ?? []).map((nom, i) => ({ id: id * 10 + i + 1, url: `/photos/${nom}.jpg`, est_principale: i === 0, ordre: i + 1 })),
});

const utilisateur = (id, role, civilite, prenom, nom, email, ville, telephone) => ({
  id, civilite, nom, prenom, date_naissance: "1992-04-12", email, telephone,
  adresse: "12 rue des Orangers", code_postal: "", ville, pays: "Maroc", role,
});

export const MOTS_DE_PASSE = {
  "admin@agence.ma": "Admin12345!",
  "demo@agence.ma": "Demo12345!",
};

const utilisateurs = [
  utilisateur(1, "ADMIN", "M", "Admin", "Agence", "admin@agence.ma", "Rabat", "+212 6 00 00 00 00"),
  utilisateur(2, "CLIENT", "MME", "Salma", "Benali", "demo@agence.ma", "Casablanca", "+212 6 61 23 45 67"),
  utilisateur(3, "CLIENT", "M", "Youssef", "El Idrissi", "youssef.elidrissi@exemple.ma", "Fès", "+212 6 62 34 56 78"),
  utilisateur(4, "CLIENT", "MME", "Khadija", "Alaoui", "khadija.alaoui@exemple.ma", "Tanger", "+212 6 63 45 67 89"),
  utilisateur(5, "CLIENT", "M", "Omar", "Tazi", "omar.tazi@exemple.ma", "Marrakech", "+212 6 64 56 78 90"),
  utilisateur(6, "CLIENT", "MME", "Imane", "Chraibi", "imane.chraibi@exemple.ma", "Rabat", "+212 6 65 67 89 01"),
];

const prixTotal = (bien, debut, fin) => {
  const nuits = Math.max(1, Math.round((new Date(fin) - new Date(debut)) / 86400000));
  if (bien.unite_prix === "SEMAINE") return Math.ceil(nuits / 7) * bien.prix;
  if (bien.unite_prix === "MOIS") return Math.ceil(nuits / 30) * bien.prix;
  return nuits * bien.prix;
};

export function creerEtatInitial() {
  const biens = BIENS_BRUTS.map((b, i) => construireBien(b, i + 1));
  const bien = (id) => biens.find((b) => b.id === id);

  // [bien_id, user_id, début (jours), durée (jours), personnes, statut]
  const lignes = [
    [3, 2, -150, 7, 4, "TERMINEE"], [1, 3, -140, 5, 2, "TERMINEE"], [4, 4, -125, 7, 6, "TERMINEE"],
    [13, 5, -112, 4, 2, "TERMINEE"], [2, 6, -100, 30, 2, "TERMINEE"], [15, 3, -88, 6, 5, "TERMINEE"],
    [1, 2, -74, 3, 2, "TERMINEE"], [3, 5, -61, 7, 3, "ANNULEE"], [4, 6, -52, 14, 7, "TERMINEE"],
    [11, 4, -41, 30, 1, "TERMINEE"], [13, 2, -33, 5, 2, "TERMINEE"], [1, 5, -24, 6, 2, "TERMINEE"],
    [15, 6, -16, 5, 4, "TERMINEE"], [3, 3, -9, 7, 3, "CONFIRMEE"], [2, 4, -3, 30, 2, "CONFIRMEE"],
    [4, 2, 6, 7, 5, "CONFIRMEE"], [12, 5, 12, 30, 4, "CONFIRMEE"], [13, 6, 18, 4, 2, "CONFIRMEE"],
    [1, 4, 27, 5, 2, "ANNULEE"], [3, 2, 41, 7, 4, "CONFIRMEE"],
  ];
  const reservations = lignes.map(([bienId, userId, debut, duree, personnes, statut], i) => {
    const date_debut = jour(debut);
    const date_fin = jour(debut + duree);
    return {
      id: i + 1, bien_id: bienId, user_id: userId, date_debut, date_fin,
      nb_personnes: personnes, prix_total: prixTotal(bien(bienId), date_debut, date_fin), statut,
    };
  });

  const heure = (decalage, h, m = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + decalage);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  // [bien_id, user_id, date, message, statut]
  const visites = [
    [6, 3, heure(-20, 10), "Je souhaite visiter avec mon épouse.", "EFFECTUEE"],
    [7, 4, heure(-12, 15), null, "EFFECTUEE"],
    [10, 5, heure(-6, 11, 30), "Disponible uniquement le matin.", "ANNULEE"],
    [16, 2, heure(2, 10), "Nous souhaitons voir l'état de la toiture.", "CONFIRMEE"],
    [19, 6, heure(3, 16), null, "CONFIRMEE"],
    [8, 3, heure(5, 9, 30), "Pouvons-nous visiter le jardin en priorité ?", "CONFIRMEE"],
    [17, 4, heure(8, 14), null, "CONFIRMEE"],
    [7, 5, heure(11, 17), "Je viendrai accompagné de mon architecte.", "CONFIRMEE"],
  ].map(([bienId, userId, date_heure, message, statut], i) => ({
    id: i + 1, bien_id: bienId, user_id: userId, date_heure, message, statut,
  }));

  return { biens, utilisateurs, reservations, reunions: visites, prochainBien: biens.length + 1, prochainUtilisateur: 7 };
}

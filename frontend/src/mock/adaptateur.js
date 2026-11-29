// Faux serveur du mode démo : répond aux mêmes routes que backend/routes/api.php,
// avec les mêmes formats de réponse et les mêmes messages de validation.
// Activé uniquement avec VITE_MOCK=true (voir src/api/axiosClient.js).
import { MOTS_DE_PASSE, construireBien, creerEtatInitial, regions, types, villes } from "./donnees";

const CLE_STOCKAGE = "agence.demo.v4";

function chargerEtat() {
  try {
    const sauvegarde = localStorage.getItem(CLE_STOCKAGE);
    if (sauvegarde) return JSON.parse(sauvegarde);
  } catch { /* stockage indisponible : on repart des données d'origine */ }
  return creerEtatInitial();
}

const etat = chargerEtat();
const sauvegarder = () => {
  try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat)); } catch { /* sans importance */ }
};

// ---------- Utilitaires de réponse ----------
class ErreurDemo extends Error {
  constructor(status, data, config) {
    super(`Erreur ${status}`);
    this.response = { status, data, config, headers: {} };
  }
}
const echec = (status, message) => { throw new ErreurDemo(status, { message }); };
const invalide = (erreurs) => { throw new ErreurDemo(422, { message: "Les données fournies sont invalides.", errors: erreurs }); };
const collection = (data) => ({ data });
const cree = (corps) => ({ __status: 201, corps });
const pagination = (liste, page, parPage) => {
  const dernierePage = Math.max(1, Math.ceil(liste.length / parPage));
  return {
    data: liste.slice((page - 1) * parPage, page * parPage),
    links: {},
    meta: { current_page: page, last_page: dernierePage, per_page: parPage, total: liste.length },
  };
};

const utilisateurPublic = (u) => u;
const trouverBien = (id) => etat.biens.find((b) => b.id === Number(id));
const enrichir = (ligne) => ({
  ...ligne,
  bien: trouverBien(ligne.bien_id),
  user: utilisateurPublic(etat.utilisateurs.find((u) => u.id === ligne.user_id)),
});
const sansIds = ({ bien_id, user_id, ...reste }) => reste; // eslint-disable-line no-unused-vars

// ---------- Authentification ----------
const utilisateurConnecte = (config) => {
  const jeton = String(config.headers?.Authorization ?? config.headers?.get?.("Authorization") ?? "").replace("Bearer ", "");
  const id = Number(jeton.replace("demo-", ""));
  const utilisateur = etat.utilisateurs.find((u) => u.id === id);
  if (!jeton || !utilisateur) echec(401, "Unauthenticated.");
  return utilisateur;
};
const exigerAdmin = (config) => {
  const u = utilisateurConnecte(config);
  if (u.role !== "ADMIN") echec(403, "Accès réservé à l'agence.");
  return u;
};

// ---------- Validation des biens (mêmes règles que BienLocationRequest / BienVenteRequest) ----------
function validerBien(donnees, operation) {
  const e = {};
  const requis = "Ce champ est obligatoire.";
  if (!donnees.titre) e.titre = [requis];
  if (!donnees.type_bien_id) e.type_bien_id = [requis];
  else if (!types.some((t) => t.id === Number(donnees.type_bien_id))) e.type_bien_id = ["Valeur invalide."];
  if (!donnees.ville_id) e.ville_id = [requis];
  else if (!villes.some((v) => v.id === Number(donnees.ville_id))) e.ville_id = ["Valeur invalide."];
  if (donnees.prix === "" || donnees.prix == null) e.prix = [requis];
  else if (Number.isNaN(Number(donnees.prix))) e.prix = ["Entrez un nombre."];
  else if (Number(donnees.prix) < 1) e.prix = ["Valeur trop petite."];
  if (operation === "LOCATION") {
    if (!["LONG_TERME", "COURT_TERME"].includes(donnees.duree_location)) e.duree_location = ["Durée invalide."];
    if (!["NUIT", "SEMAINE", "MOIS"].includes(donnees.unite_prix)) e.unite_prix = ["Unité de prix invalide."];
    else if (donnees.duree_location === "COURT_TERME" && donnees.unite_prix === "MOIS") e.unite_prix = ["Courte durée : prix par nuit ou par semaine."];
    else if (donnees.duree_location === "LONG_TERME" && donnees.unite_prix !== "MOIS") e.unite_prix = ["Longue durée : prix par mois."];
  }
  if (Object.keys(e).length) invalide(e);
}

const nombreOuNull = (v) => (v === "" || v == null ? null : Number(v));

function appliquerBien(bien, donnees, operation) {
  const typeId = Number(donnees.type_bien_id);
  const villeId = Number(donnees.ville_id);
  const ville = villes.find((v) => v.id === villeId);
  Object.assign(bien, {
    titre: donnees.titre,
    description: donnees.description || null,
    adresse: donnees.adresse || null,
    surface_m2: nombreOuNull(donnees.surface_m2),
    nb_chambres: nombreOuNull(donnees.nb_chambres),
    nb_salles_bain: nombreOuNull(donnees.nb_salles_bain),
    prix: Number(donnees.prix),
    est_vedette: Boolean(donnees.est_vedette),
    type_bien_id: typeId,
    ville_id: villeId,
    type_bien: types.find((t) => t.id === typeId),
    ville: { id: ville.id, nom: ville.nom, region_id: ville.region_id },
  });
  if (donnees.statut) bien.statut = donnees.statut;
  if (operation === "LOCATION") {
    bien.duree_location = donnees.duree_location;
    bien.unite_prix = donnees.unite_prix;
  } else {
    bien.duree_location = null;
    bien.unite_prix = null;
  }
}

// ---------- Réservations ----------
function prixTotal(bien, debut, fin) {
  const nuits = Math.max(1, Math.round((new Date(fin) - new Date(debut)) / 86400000));
  if (bien.unite_prix === "SEMAINE") return Math.ceil(nuits / 7) * bien.prix;
  if (bien.unite_prix === "MOIS") return Math.ceil(nuits / 30) * bien.prix;
  return nuits * bien.prix;
}
const aujourdhuiIso = () => new Date().toISOString().split("T")[0];

// ---------- Table des routes ----------
const routes = [];
const route = (methode, motif, gestionnaire) => routes.push({ methode, regex: new RegExp(`^${motif.replace(/:id/g, "(\\d+)")}$`), gestionnaire });

// Public
route("get", "/regions", () => collection([...regions].sort((a, b) => a.nom.localeCompare(b.nom, "fr"))));
route("get", "/villes", ({ params }) => {
  let liste = villes;
  if (params.region_id) liste = liste.filter((v) => v.region_id === Number(params.region_id));
  return collection(
    [...liste].sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map((v) => ({ ...v, region: regions.find((r) => r.id === v.region_id) }))
  );
});
route("get", "/types-bien", () => collection([...types].sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"))));

route("get", "/biens", ({ params }) => {
  let liste = etat.biens.filter((b) => b.statut === "DISPONIBLE");
  const p = params;
  if (p.type_operation) liste = liste.filter((b) => b.type_operation === p.type_operation);
  if (p.type_bien_id) liste = liste.filter((b) => b.type_bien_id === Number(p.type_bien_id));
  if (p.ville_id) liste = liste.filter((b) => b.ville_id === Number(p.ville_id));
  if (p.region_id) liste = liste.filter((b) => b.ville?.region_id === Number(p.region_id));
  if (p.prix_max) liste = liste.filter((b) => b.prix <= Number(p.prix_max));
  if (p.prix_min) liste = liste.filter((b) => b.prix >= Number(p.prix_min));
  if (p.q) liste = liste.filter((b) => b.titre.toLowerCase().includes(String(p.q).toLowerCase()));
  liste = [...liste].sort((a, b) => b.id - a.id);
  const parPage = Math.min(Number(p.par_page) || 12, 48);
  return pagination(liste, Number(p.page) || 1, parPage);
});
route("get", "/biens/:id", ({ ids }) => {
  const bien = trouverBien(ids[0]);
  if (!bien) echec(404, "Introuvable.");
  return { data: bien };
});

// Authentification
route("post", "/inscription", ({ corps }) => {
  const f = corps;
  const e = {};
  const requis = "Ce champ est obligatoire.";
  ["civilite", "nom", "prenom", "date_naissance", "email", "telephone", "adresse", "ville", "pays", "password"].forEach((c) => {
    if (!f[c]) e[c] = [requis];
  });
  const email = String(f.email ?? "").trim().toLowerCase();
  if (f.email && !/^\S+@\S+\.\S+$/.test(email)) e.email = ["Entrez une adresse email valide."];
  else if (etat.utilisateurs.some((u) => u.email === email)) e.email = ["Un compte existe déjà avec cet email."];
  if (f.password && String(f.password).length < 8) e.password = ["Au moins 8 caractères."];
  else if (f.password !== f.password_confirmation) e.password = ["Les mots de passe ne correspondent pas."];
  if (!f.accepte_conditions) e.accepte_conditions = ["Vous devez accepter pour créer un compte."];
  if (Object.keys(e).length) invalide(e);
  const utilisateur = {
    id: etat.prochainUtilisateur++, civilite: f.civilite, nom: f.nom, prenom: f.prenom, date_naissance: f.date_naissance,
    email, telephone: f.telephone, adresse: f.adresse, code_postal: f.code_postal || null, ville: f.ville, pays: f.pays, role: "CLIENT",
  };
  etat.utilisateurs.push(utilisateur);
  MOTS_DE_PASSE[email] = f.password;
  sauvegarder();
  return cree({ user: utilisateur, token: `demo-${utilisateur.id}` });
});
route("post", "/connexion", ({ corps }) => {
  const email = String(corps.email ?? "").trim().toLowerCase();
  const utilisateur = etat.utilisateurs.find((u) => u.email === email);
  if (!utilisateur || MOTS_DE_PASSE[email] !== corps.password) invalide({ email: ["Email ou mot de passe incorrect."] });
  return { user: utilisateur, token: `demo-${utilisateur.id}` };
});
route("post", "/deconnexion", ({ config }) => { utilisateurConnecte(config); return { message: "Déconnecté." }; });
route("get", "/moi", ({ config }) => ({ user: utilisateurConnecte(config) }));

// Réservations et visites du client connecté
route("get", "/mes-reservations", ({ config }) => {
  const u = utilisateurConnecte(config);
  return collection(etat.reservations.filter((r) => r.user_id === u.id).map((r) => sansIds(enrichir(r))).reverse());
});
route("post", "/reservations", ({ config, corps }) => {
  const u = utilisateurConnecte(config);
  const e = {};
  if (!corps.date_debut) e.date_debut = ["Ce champ est obligatoire."];
  else if (corps.date_debut < aujourdhuiIso()) e.date_debut = ["La date d'arrivée ne peut pas être dans le passé."];
  if (!corps.date_fin) e.date_fin = ["Ce champ est obligatoire."];
  else if (corps.date_debut && corps.date_fin <= corps.date_debut) e.date_fin = ["La date de départ doit être après la date d'arrivée."];
  const personnes = corps.nb_personnes === "" || corps.nb_personnes == null ? 1 : Number(corps.nb_personnes);
  if (!Number.isInteger(personnes) || personnes < 1 || personnes > 50) e.nb_personnes = ["Valeur invalide."];
  if (Object.keys(e).length) invalide(e);
  const bien = etat.biens.find((b) => b.id === Number(corps.bien_id) && b.type_operation === "LOCATION" && b.statut === "DISPONIBLE");
  if (!bien) invalide({ bien_id: ["Ce bien n'est pas disponible à la réservation."] });
  const chevauche = etat.reservations.some(
    (r) => r.bien_id === bien.id && r.statut === "CONFIRMEE" && r.date_debut < corps.date_fin && r.date_fin > corps.date_debut
  );
  if (chevauche) invalide({ date_debut: ["Ce bien est déjà réservé sur cette période."] });
  const reservation = {
    id: Math.max(0, ...etat.reservations.map((r) => r.id)) + 1, bien_id: bien.id, user_id: u.id,
    date_debut: corps.date_debut, date_fin: corps.date_fin, nb_personnes: personnes,
    prix_total: prixTotal(bien, corps.date_debut, corps.date_fin), statut: "CONFIRMEE",
  };
  etat.reservations.push(reservation);
  sauvegarder();
  return cree({ data: sansIds(enrichir(reservation)) });
});
route("delete", "/reservations/:id", ({ config, ids }) => {
  const u = utilisateurConnecte(config);
  const r = etat.reservations.find((x) => x.id === Number(ids[0]) && x.user_id === u.id);
  if (!r) echec(404, "Introuvable.");
  r.statut = "ANNULEE";
  sauvegarder();
  return { message: "Réservation annulée." };
});

route("get", "/mes-reunions", ({ config }) => {
  const u = utilisateurConnecte(config);
  return collection(etat.reunions.filter((r) => r.user_id === u.id).map((r) => sansIds(enrichir(r))).reverse());
});
route("post", "/reunions", ({ config, corps }) => {
  const u = utilisateurConnecte(config);
  const e = {};
  if (!corps.date_heure) e.date_heure = ["Ce champ est obligatoire."];
  else if (new Date(corps.date_heure) <= new Date()) e.date_heure = ["Choisissez une date dans le futur."];
  if (corps.message && String(corps.message).length > 500) e.message = ["Valeur trop longue."];
  if (Object.keys(e).length) invalide(e);
  const bien = trouverBien(corps.bien_id);
  if (!bien) invalide({ bien_id: ["Bien introuvable."] });
  const reunion = {
    id: Math.max(0, ...etat.reunions.map((r) => r.id)) + 1, bien_id: bien.id, user_id: u.id,
    date_heure: new Date(corps.date_heure).toISOString(), message: corps.message || null, statut: "CONFIRMEE",
  };
  etat.reunions.push(reunion);
  sauvegarder();
  return cree({ data: sansIds(enrichir(reunion)) });
});
route("delete", "/reunions/:id", ({ config, ids }) => {
  const u = utilisateurConnecte(config);
  const r = etat.reunions.find((x) => x.id === Number(ids[0]) && x.user_id === u.id);
  if (!r) echec(404, "Introuvable.");
  r.statut = "ANNULEE";
  sauvegarder();
  return { message: "Visite annulée." };
});

// Espace agence : locations et ventes (même logique, opération différente)
[["locations", "LOCATION", ["DISPONIBLE", "RESERVE", "LOUE"], "loué"], ["ventes", "VENTE", ["DISPONIBLE", "RESERVE", "VENDU"], "vendu"]].forEach(
  ([chemin, operation, statuts, motFinal]) => {
    const trouver = (id) => {
      const b = etat.biens.find((x) => x.id === Number(id) && x.type_operation === operation);
      if (!b) echec(404, "Introuvable.");
      return b;
    };
    route("get", `/admin/${chemin}`, ({ config }) => {
      exigerAdmin(config);
      return collection(etat.biens.filter((b) => b.type_operation === operation).sort((a, b) => b.id - a.id).slice(0, 100));
    });
    route("get", `/admin/${chemin}/:id`, ({ config, ids }) => { exigerAdmin(config); return { data: trouver(ids[0]) }; });
    route("post", `/admin/${chemin}`, ({ config, corps }) => {
      exigerAdmin(config);
      validerBien(corps, operation);
      const bien = construireBien(
        { titre: corps.titre, ville: villes.find((v) => v.id === Number(corps.ville_id)).nom, type: types.find((t) => t.id === Number(corps.type_bien_id)).libelle,
          operation, duree: null, unite: null, prix: 0, chambres: null, bains: null, surface: null, vedette: false, statut: "DISPONIBLE" },
        etat.prochainBien++
      );
      bien.photos = [];
      appliquerBien(bien, { ...corps, statut: corps.statut || "DISPONIBLE" }, operation);
      etat.biens.push(bien);
      sauvegarder();
      return cree({ data: bien });
    });
    route("put", `/admin/${chemin}/:id`, ({ config, ids, corps }) => {
      exigerAdmin(config);
      const bien = trouver(ids[0]);
      validerBien(corps, operation);
      appliquerBien(bien, corps, operation);
      sauvegarder();
      return { data: bien };
    });
    route("patch", `/admin/${chemin}/:id/statut`, ({ config, ids, corps }) => {
      exigerAdmin(config);
      const bien = trouver(ids[0]);
      if (!statuts.includes(corps.statut)) invalide({ statut: ["État invalide."] });
      bien.statut = corps.statut;
      sauvegarder();
      return { data: bien };
    });
    route("delete", `/admin/${chemin}/:id`, ({ config, ids }) => {
      exigerAdmin(config);
      const bien = trouver(ids[0]);
      if (bien.statut === statuts[2]) {
        echec(409, `Ce bien est ${operation === "LOCATION" ? "actuellement" : "déjà"} ${motFinal} : changez d'abord son état avant de le supprimer.`);
      }
      etat.biens = etat.biens.filter((b) => b.id !== bien.id);
      sauvegarder();
      return { message: "Bien supprimé." };
    });
  }
);

// Photos (les fichiers choisis sont affichés via une URL locale, sans envoi réel)
const listePhotos = (bien) => ({ data: bien.photos });
route("post", "/admin/biens/:id/photos", ({ config, ids, corps }) => {
  exigerAdmin(config);
  const bien = trouverBien(ids[0]);
  if (!bien) echec(404, "Introuvable.");
  const fichiers = typeof corps?.getAll === "function" ? corps.getAll("photos[]") : [];
  if (!fichiers.length) invalide({ photos: ["Choisissez au moins une photo."] });
  if (bien.photos.length + fichiers.length > 10) echec(422, "10 photos maximum par bien.");
  fichiers.forEach((f, i) => {
    bien.photos.push({ id: Date.now() + i, url: URL.createObjectURL(f), est_principale: bien.photos.length === 0 && i === 0, ordre: bien.photos.length + 1 });
  });
  return listePhotos(bien);
});
const bienDePhoto = (idPhoto) => etat.biens.find((b) => b.photos.some((p) => p.id === Number(idPhoto)));
route("patch", "/admin/photos/:id/principale", ({ config, ids }) => {
  exigerAdmin(config);
  const bien = bienDePhoto(ids[0]);
  if (!bien) echec(404, "Introuvable.");
  bien.photos.forEach((p) => { p.est_principale = p.id === Number(ids[0]); });
  bien.photos.sort((a, b) => Number(b.est_principale) - Number(a.est_principale));
  sauvegarder();
  return listePhotos(bien);
});
route("delete", "/admin/photos/:id", ({ config, ids }) => {
  exigerAdmin(config);
  const bien = bienDePhoto(ids[0]);
  if (!bien) echec(404, "Introuvable.");
  bien.photos = bien.photos.filter((p) => p.id !== Number(ids[0]));
  if (bien.photos.length && !bien.photos.some((p) => p.est_principale)) bien.photos[0].est_principale = true;
  sauvegarder();
  return listePhotos(bien);
});

// Réservations et visites vues par l'agence
route("get", "/admin/reservations", ({ config }) => {
  exigerAdmin(config);
  return collection([...etat.reservations].sort((a, b) => b.id - a.id).map((r) => sansIds(enrichir(r))));
});
route("patch", "/admin/reservations/:id/statut", ({ config, ids, corps }) => {
  exigerAdmin(config);
  const r = etat.reservations.find((x) => x.id === Number(ids[0]));
  if (!r) echec(404, "Introuvable.");
  if (!["CONFIRMEE", "ANNULEE", "TERMINEE"].includes(corps.statut)) invalide({ statut: ["État invalide."] });
  r.statut = corps.statut;
  sauvegarder();
  return { data: sansIds(enrichir(r)) };
});
route("get", "/admin/reunions", ({ config }) => {
  exigerAdmin(config);
  return collection([...etat.reunions].sort((a, b) => b.id - a.id).map((r) => sansIds(enrichir(r))));
});
route("patch", "/admin/reunions/:id/statut", ({ config, ids, corps }) => {
  exigerAdmin(config);
  const r = etat.reunions.find((x) => x.id === Number(ids[0]));
  if (!r) echec(404, "Introuvable.");
  if (!["CONFIRMEE", "ANNULEE", "EFFECTUEE"].includes(corps.statut)) invalide({ statut: ["État invalide."] });
  r.statut = corps.statut;
  sauvegarder();
  return { data: sansIds(enrichir(r)) };
});

// ---------- Point d'entrée : adaptateur axios ----------
export async function adaptateurDemo(config) {
  await new Promise((resolve) => setTimeout(resolve, 220)); // latence réaliste
  const chemin = String(config.url ?? "").split("?")[0].replace(/\/$/, "");
  const methode = String(config.method ?? "get").toLowerCase();

  let corps = config.data;
  if (typeof corps === "string") {
    try { corps = JSON.parse(corps); } catch { corps = {}; }
  }

  const trouvee = routes.find((r) => r.methode === methode && r.regex.test(chemin));
  if (!trouvee) throw new ErreurDemo(404, { message: "Route introuvable (mode démo)." }, config);

  try {
    const ids = chemin.match(trouvee.regex).slice(1);
    const resultat = trouvee.gestionnaire({ config, params: config.params ?? {}, corps: corps ?? {}, ids });
    const status = resultat.__status ?? 200;
    const data = resultat.__status ? resultat.corps : resultat;
    return { data, status, statusText: "OK", headers: {}, config, request: {} };
  } catch (err) {
    if (err instanceof ErreurDemo) err.response.config = config;
    throw err;
  }
}

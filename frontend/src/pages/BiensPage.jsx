import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getTousLesBiens } from "../api/bienApi";
import { getRegions, getTypesBien, getVilles } from "../api/referentielApi";
import BienCard, { SqueletteCarte } from "../components/BienCard";
import { IconeFermer, IconeFiltres, IconeRetablir } from "../components/Icones";
import { LIBELLES_DUREE, pluriel, prixComparable } from "../utils/biens";
import { formatMontant } from "../utils/formatPrix";

const TRIS = [
  { valeur: "recents", label: "Plus récents" },
  { valeur: "prix_asc", label: "Prix croissant" },
  { valeur: "prix_desc", label: "Prix décroissant" },
  { valeur: "surface_desc", label: "Surface décroissante" },
  { valeur: "coeur", label: "Coups de cœur d’abord" },
];
const OPERATIONS = [
  { valeur: "", label: "Tous" },
  { valeur: "LOCATION", label: "Louer" },
  { valeur: "VENTE", label: "Acheter" },
];
const CHAMBRES = [{ valeur: "", label: "Indifférent" }, { valeur: "1", label: "1+" }, { valeur: "2", label: "2+" }, { valeur: "3", label: "3+" }, { valeur: "4", label: "4+" }];
const SURFACES = [{ valeur: "", label: "Indifférente" }, { valeur: "50", label: "50 m²+" }, { valeur: "100", label: "100 m²+" }, { valeur: "200", label: "200 m²+" }];
const PAS_AFFICHAGE = 12;

// Les filtres sont stockés dans l'adresse de la page : on peut les partager ou revenir en arrière.
// Filtres envoyés au backend : type_operation, region_id, ville_id, type_bien_id, prix_min, prix_max, q.
// Filtres appliqués ici (le backend ne les propose pas) : chambres, surface, durée, coups de cœur, tri.
const CLES_SERVEUR = ["type_operation", "region_id", "ville_id", "type_bien_id", "prix_min", "prix_max", "q"];

export default function BiensPage() {
  const [params, setParams] = useSearchParams();
  const lire = (cle) => params.get(cle) ?? "";

  const [regions, setRegions] = useState([]);
  const [types, setTypes] = useState([]);
  const [villes, setVilles] = useState({ regionId: "", liste: [] });
  const [resultat, setResultat] = useState({ cle: null, biens: [], erreur: false });
  const [limite, setLimite] = useState(PAS_AFFICHAGE);
  const [panneauOuvert, setPanneauOuvert] = useState(false);

  const operation = lire("type_operation");
  const regionId = lire("region_id");

  // Champs texte : saisie locale, puis application dans l'adresse après une courte pause
  const [saisie, setSaisie] = useState({ q: lire("q"), prix_min: lire("prix_min"), prix_max: lire("prix_max") });
  const minuteur = useRef(null);

  const modifier = (changements) => {
    const suivant = new URLSearchParams(params);
    Object.entries(changements).forEach(([cle, valeur]) => {
      if (valeur === "" || valeur == null || valeur === false) suivant.delete(cle);
      else suivant.set(cle, valeur === true ? "1" : valeur);
    });
    setParams(suivant, { replace: true });
    setLimite(PAS_AFFICHAGE);
  };

  const saisir = (cle, valeur) => {
    setSaisie((s) => ({ ...s, [cle]: valeur }));
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => modifier({ [cle]: valeur }), 400);
  };
  useEffect(() => () => clearTimeout(minuteur.current), []);

  // Référentiels
  useEffect(() => {
    getRegions().then(setRegions);
    getTypesBien().then(setTypes);
  }, []);
  useEffect(() => {
    let actif = true;
    getVilles(regionId).then((liste) => { if (actif) setVilles({ regionId, liste }); });
    return () => { actif = false; };
  }, [regionId]);
  const villesAffichees = villes.regionId === regionId ? villes.liste : [];

  // Chargement des biens : repart à chaque changement d'un filtre « serveur »
  const filtresServeur = useMemo(() => {
    const f = {};
    CLES_SERVEUR.forEach((cle) => { const v = params.get(cle); if (v) f[cle] = v; });
    return f;
  }, [params]);
  const cle = JSON.stringify(filtresServeur);
  const [tentative, setTentative] = useState(0);
  const cleRequete = `${cle}#${tentative}`;

  // Ne relance la requête que si un filtre « serveur » change (ou sur « Réessayer »)
  useEffect(() => {
    let actif = true;
    getTousLesBiens(JSON.parse(cle))
      .then((biens) => { if (actif) setResultat({ cle: cleRequete, biens, erreur: false }); })
      .catch(() => { if (actif) setResultat({ cle: cleRequete, biens: [], erreur: true }); });
    return () => { actif = false; };
  }, [cle, cleRequete]);
  const chargement = resultat.cle !== cleRequete;

  // Filtres et tri appliqués côté navigateur
  const chambresMin = Number(lire("chambres")) || 0;
  const surfaceMin = Number(lire("surface_min")) || 0;
  const duree = lire("duree");
  const coeurSeulement = lire("coeur") === "1";
  const tri = lire("tri") || "recents";

  const biens = useMemo(() => {
    let liste = resultat.biens.filter(
      (b) =>
        (!chambresMin || (b.chambres ?? 0) >= chambresMin) &&
        (!surfaceMin || (b.surface ?? 0) >= surfaceMin) &&
        (!duree || b.duree === duree) &&
        (!coeurSeulement || b.coupDeCoeur)
    );
    const ordres = {
      prix_asc: (a, b) => prixComparable(a) - prixComparable(b),
      prix_desc: (a, b) => prixComparable(b) - prixComparable(a),
      surface_desc: (a, b) => (b.surface ?? 0) - (a.surface ?? 0),
      coeur: (a, b) => Number(b.coupDeCoeur) - Number(a.coupDeCoeur),
    };
    if (ordres[tri]) liste = [...liste].sort(ordres[tri]);
    return liste;
  }, [resultat.biens, chambresMin, surfaceMin, duree, coeurSeulement, tri]);

  // Pastilles des filtres actifs
  const nomDe = (liste, id, champ) => liste.find((x) => String(x.id) === String(id))?.[champ];
  const actifs = [
    operation && { cle: "type_operation", label: operation === "VENTE" ? "À acheter" : "À louer" },
    regionId && nomDe(regions, regionId, "nom") && { cle: "region_id", label: nomDe(regions, regionId, "nom"), aussi: ["ville_id"] },
    lire("ville_id") && nomDe(villesAffichees, lire("ville_id"), "nom") && { cle: "ville_id", label: nomDe(villesAffichees, lire("ville_id"), "nom") },
    lire("type_bien_id") && nomDe(types, lire("type_bien_id"), "libelle") && { cle: "type_bien_id", label: nomDe(types, lire("type_bien_id"), "libelle") },
    lire("prix_min") && { cle: "prix_min", label: `Dès ${formatMontant(lire("prix_min"))} DH`, saisie: "prix_min" },
    lire("prix_max") && { cle: "prix_max", label: `Jusqu’à ${formatMontant(lire("prix_max"))} DH`, saisie: "prix_max" },
    lire("q") && { cle: "q", label: `« ${lire("q")} »`, saisie: "q" },
    chambresMin > 0 && { cle: "chambres", label: `${chambresMin}+ chambres` },
    surfaceMin > 0 && { cle: "surface_min", label: `${surfaceMin} m² et plus` },
    duree && { cle: "duree", label: LIBELLES_DUREE[duree] },
    coeurSeulement && { cle: "coeur", label: "Coups de cœur" },
  ].filter(Boolean);

  const retirer = (filtre) => {
    const changements = { [filtre.cle]: "" };
    (filtre.aussi ?? []).forEach((c) => { changements[c] = ""; });
    if (filtre.saisie) setSaisie((s) => ({ ...s, [filtre.saisie]: "" }));
    modifier(changements);
  };
  const toutReinitialiser = () => {
    setSaisie({ q: "", prix_min: "", prix_max: "" });
    setParams({}, { replace: true });
    setLimite(PAS_AFFICHAGE);
  };

  const titre = operation === "LOCATION" ? "Biens à louer" : operation === "VENTE" ? "Biens à vendre" : "Tous les biens";
  const visibles = biens.slice(0, limite);

  const choixPuces = (cleFiltre, options, valeurActive) => (
    <div className="filtre-puces">
      {options.map((o) => (
        <button key={o.valeur} type="button" className={`puce${valeurActive === o.valeur ? " actif" : ""}`} aria-pressed={valeurActive === o.valeur} onClick={() => modifier({ [cleFiltre]: o.valeur })}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <main className="container page-biens">
      <header className="page-entete">
        <h1>{titre}</h1>
        <p>Affinez la recherche avec les filtres : les résultats s’actualisent aussitôt.</p>
        <svg className="page-entete-etoile" viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,4 36.8,20.5 51.8,12.2 43.5,27.2 60,32 43.5,36.8 51.8,51.8 36.8,43.5 32,60 27.2,43.5 12.2,51.8 20.5,36.8 4,32 20.5,27.2 12.2,12.2 27.2,20.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </header>

      <div className="biens-mise-en-page">
        <button type="button" className="bouton-contour bouton-filtres-mobile" onClick={() => setPanneauOuvert(true)}>
          <IconeFiltres />Filtres{actifs.length > 0 && <span className="compteur">{actifs.length}</span>}
        </button>

        <aside className={`filtres${panneauOuvert ? " ouvert" : ""}`} aria-label="Filtres de recherche">
          <div className="filtres-tete">
            <h2>Filtres</h2>
            <button type="button" className="bouton-rond filtres-fermer" aria-label="Fermer les filtres" onClick={() => setPanneauOuvert(false)}><IconeFermer /></button>
          </div>

          <div className="filtres-corps">
            <label className="filtre">
              <span className="filtre-titre">Recherche</span>
              <input type="search" placeholder="Mot du titre : villa, riad, vue…" value={saisie.q} onChange={(e) => saisir("q", e.target.value)} />
            </label>

            <div className="filtre">
              <span className="filtre-titre">Je souhaite</span>
              {choixPuces("type_operation", OPERATIONS, operation)}
            </div>

            <label className="filtre">
              <span className="filtre-titre">Région</span>
              <select value={regionId} onChange={(e) => modifier({ region_id: e.target.value, ville_id: "" })}>
                <option value="">Toutes les régions</option>
                {regions.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
              </select>
            </label>
            <label className="filtre">
              <span className="filtre-titre">Ville</span>
              <select value={lire("ville_id")} onChange={(e) => modifier({ ville_id: e.target.value })}>
                <option value="">Toutes les villes</option>
                {villesAffichees.map((v) => <option key={v.id} value={v.id}>{v.nom}</option>)}
              </select>
            </label>
            <label className="filtre">
              <span className="filtre-titre">Type de bien</span>
              <select value={lire("type_bien_id")} onChange={(e) => modifier({ type_bien_id: e.target.value })}>
                <option value="">Tous les types</option>
                {types.map((t) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
              </select>
            </label>

            <fieldset className="filtre">
              <legend className="filtre-titre">Budget (DH)</legend>
              <div className="filtre-duo">
                <input type="number" min="0" step="1000" inputMode="numeric" placeholder="Min" aria-label="Budget minimum" value={saisie.prix_min} onChange={(e) => saisir("prix_min", e.target.value)} />
                <input type="number" min="0" step="1000" inputMode="numeric" placeholder="Max" aria-label="Budget maximum" value={saisie.prix_max} onChange={(e) => saisir("prix_max", e.target.value)} />
              </div>
              <small>Pour une location, le budget s’applique au prix affiché (par nuit, semaine ou mois).</small>
            </fieldset>

            <div className="filtre">
              <span className="filtre-titre">Chambres</span>
              {choixPuces("chambres", CHAMBRES, lire("chambres"))}
            </div>
            <div className="filtre">
              <span className="filtre-titre">Surface</span>
              {choixPuces("surface_min", SURFACES, lire("surface_min"))}
            </div>
            {operation !== "VENTE" && (
              <div className="filtre">
                <span className="filtre-titre">Durée de location</span>
                {choixPuces("duree", [{ valeur: "", label: "Toutes" }, { valeur: "COURT_TERME", label: "Courte" }, { valeur: "LONG_TERME", label: "Longue" }], duree)}
              </div>
            )}
            <label className="case">
              <input type="checkbox" checked={coeurSeulement} onChange={(e) => modifier({ coeur: e.target.checked })} />
              <span>Coups de cœur uniquement</span>
            </label>
          </div>

          <div className="filtres-pied">
            <button type="button" className="bouton-texte" onClick={toutReinitialiser}><IconeRetablir />Tout réinitialiser</button>
            <button type="button" className="bouton-noir filtres-appliquer" onClick={() => setPanneauOuvert(false)}>
              Voir {chargement ? "les résultats" : pluriel(biens.length, "bien")}
            </button>
          </div>
        </aside>
        {panneauOuvert && <button type="button" className="filtres-voile" aria-label="Fermer les filtres" onClick={() => setPanneauOuvert(false)} />}

        <section className="resultats" aria-live="polite" aria-busy={chargement}>
          <div className="resultats-barre">
            <p className="resultats-compte">{chargement ? "Recherche en cours…" : pluriel(biens.length, "bien trouvé", "biens trouvés")}</p>
            <label className="tri">
              <span>Trier par</span>
              <select value={tri} onChange={(e) => modifier({ tri: e.target.value === "recents" ? "" : e.target.value })} title="Les locations sont comparées sur une base mensuelle.">
                {TRIS.map((t) => <option key={t.valeur} value={t.valeur}>{t.label}</option>)}
              </select>
            </label>
          </div>

          {actifs.length > 0 && (
            <div className="filtres-actifs">
              {actifs.map((f) => (
                <button key={f.cle} type="button" className="puce-active" onClick={() => retirer(f)} aria-label={`Retirer le filtre : ${f.label}`}>
                  {f.label}<IconeFermer />
                </button>
              ))}
            </div>
          )}

          {resultat.erreur && !chargement ? (
            <div className="etat-vide">
              <h2>Le serveur ne répond pas</h2>
              <p>Impossible de charger les biens pour le moment. Vérifiez votre connexion puis réessayez.</p>
              <button type="button" className="bouton-noir bouton-auto" onClick={() => setTentative(tentative + 1)}>Réessayer</button>
            </div>
          ) : chargement ? (
            <div className="grille-biens">{Array.from({ length: 6 }, (_, i) => <SqueletteCarte key={i} />)}</div>
          ) : biens.length === 0 ? (
            <div className="etat-vide">
              <h2>Aucun bien ne correspond</h2>
              <p>Essayez d’élargir votre budget, de retirer un filtre ou de choisir une autre ville.</p>
              {actifs.length > 0 && <button type="button" className="bouton-noir bouton-auto" onClick={toutReinitialiser}>Réinitialiser les filtres</button>}
            </div>
          ) : (
            <>
              <div className="grille-biens">{visibles.map((b, i) => <BienCard key={b.id} bien={b} indice={i % 12} />)}</div>
              {biens.length > visibles.length && (
                <div className="voir-plus">
                  <button type="button" className="bouton-contour" onClick={() => setLimite(limite + PAS_AFFICHAGE)}>
                    Afficher plus de biens ({biens.length - visibles.length} restants)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

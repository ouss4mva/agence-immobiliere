import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRegions, getTypesBien, getVilles } from "../api/referentielApi";
import { IconeRecherche, IconeRetablir } from "./Icones";

const OPERATIONS = [
  { valeur: "", label: "Tous les biens" },
  { valeur: "LOCATION", label: "Louer" },
  { valeur: "VENTE", label: "Acheter" },
];

// Recherche de l'accueil : envoie vers /biens avec les critères choisis (filtres gérés par le backend)
export default function BarreRecherche() {
  const navigate = useNavigate();
  const [operation, setOperation] = useState("");
  const [regionId, setRegionId] = useState("");
  const [villeId, setVilleId] = useState("");
  const [typeId, setTypeId] = useState("");
  const [budget, setBudget] = useState("");
  const [regions, setRegions] = useState([]);
  const [types, setTypes] = useState([]);
  const [villes, setVilles] = useState({ regionId: "", liste: [] });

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

  const changerRegion = (e) => {
    setRegionId(e.target.value);
    setVilleId("");
  };

  const reinitialiser = () => {
    setOperation(""); setRegionId(""); setVilleId(""); setTypeId(""); setBudget("");
  };

  const rechercher = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (operation) params.set("type_operation", operation);
    if (regionId) params.set("region_id", regionId);
    if (villeId) params.set("ville_id", villeId);
    if (typeId) params.set("type_bien_id", typeId);
    if (budget) params.set("prix_max", budget);
    navigate(`/biens${params.toString() ? `?${params}` : ""}`);
  };

  return (
    <form className="recherche" onSubmit={rechercher} aria-label="Rechercher un bien">
      <div className="recherche-onglets" role="group" aria-label="Type d’opération">
        {OPERATIONS.map((o) => (
          <button key={o.label} type="button" className={`recherche-onglet${operation === o.valeur ? " actif" : ""}`} aria-pressed={operation === o.valeur} onClick={() => setOperation(o.valeur)}>
            {o.label}
          </button>
        ))}
      </div>

      <div className="recherche-champs">
        <label className="recherche-champ">
          <span>Région</span>
          <select value={regionId} onChange={changerRegion}>
            <option value="">Toutes les régions</option>
            {regions.map((r) => <option key={r.id} value={r.id}>{r.nom}</option>)}
          </select>
        </label>
        <label className="recherche-champ">
          <span>Ville</span>
          <select value={villeId} onChange={(e) => setVilleId(e.target.value)}>
            <option value="">Toutes les villes</option>
            {villesAffichees.map((v) => <option key={v.id} value={v.id}>{v.nom}</option>)}
          </select>
        </label>
        <label className="recherche-champ">
          <span>Type de bien</span>
          <select value={typeId} onChange={(e) => setTypeId(e.target.value)}>
            <option value="">Tous les types</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.libelle}</option>)}
          </select>
        </label>
        <label className="recherche-champ">
          <span>Budget maximum (DH)</span>
          <input type="number" min="0" step="1000" inputMode="numeric" placeholder="Sans limite" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </label>

        <div className="recherche-actions">
          <button type="button" className="bouton-rond" aria-label="Réinitialiser la recherche" title="Réinitialiser" onClick={reinitialiser}><IconeRetablir /></button>
          <button type="submit" className="bouton-safran bouton-recherche"><IconeRecherche />Rechercher</button>
        </div>
      </div>
    </form>
  );
}

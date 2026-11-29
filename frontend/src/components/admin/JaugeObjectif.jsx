import { useEffect, useState } from "react";
import { formatMontant } from "../../utils/formatPrix";
import { IconeCrayon } from "../Icones";

// Jauge en demi-cercle : progression du chiffre d'affaires du mois vers l'objectif (modifiable)
export default function JaugeObjectif({ realise, objectif, mois, onChangerObjectif }) {
  const [edition, setEdition] = useState(false);
  const [saisie, setSaisie] = useState(String(objectif));
  const [montee, setMontee] = useState(false); // la jauge démarre vide puis se remplit
  useEffect(() => {
    const minuteur = setTimeout(() => setMontee(true), 150);
    return () => clearTimeout(minuteur);
  }, []);

  const pourcentage = objectif > 0 ? (realise / objectif) * 100 : 0;
  const affiche = Math.min(100, Math.max(0, pourcentage));
  const reste = Math.max(0, objectif - realise);
  const atteint = realise >= objectif && objectif > 0;

  const valider = (e) => {
    e.preventDefault();
    const valeur = Number(saisie);
    if (Number.isFinite(valeur) && valeur >= 1000) {
      onChangerObjectif(Math.round(valeur));
      setEdition(false);
    }
  };

  return (
    <section className="carte-tb jauge" aria-labelledby="titre-jauge">
      <div className="carte-tb-entete">
        <div>
          <h2 id="titre-jauge">Objectif du mois</h2>
          <p>{mois}</p>
        </div>
        {!edition && (
          <button type="button" className="bouton-texte bouton-petit" onClick={() => { setSaisie(String(objectif)); setEdition(true); }}>
            <IconeCrayon />Modifier
          </button>
        )}
      </div>

      <div className="jauge-visuel">
        <svg viewBox="0 0 200 118" role="img" aria-label={`${Math.round(pourcentage)} % de l’objectif atteint`}>
          <path d="M16 104A84 84 0 0 1 184 104" className="jauge-fond" pathLength="100" />
          <path d="M16 104A84 84 0 0 1 184 104" className={`jauge-valeur${atteint ? " atteint" : ""}`} pathLength="100" strokeDasharray={`${montee ? affiche : 0} 100`} />
          {[0, 25, 50, 75, 100].map((repere) => {
            const angle = Math.PI - (repere / 100) * Math.PI;
            const x1 = 100 + Math.cos(angle) * 72;
            const y1 = 104 - Math.sin(angle) * 72;
            const x2 = 100 + Math.cos(angle) * 66;
            const y2 = 104 - Math.sin(angle) * 66;
            return <line key={repere} x1={x1} y1={y1} x2={x2} y2={y2} className="jauge-repere" />;
          })}
        </svg>
        <div className="jauge-centre">
          <strong>{Math.round(pourcentage)} %</strong>
          <span>{formatMontant(realise)} DH</span>
        </div>
      </div>

      {edition ? (
        <form className="jauge-edition" onSubmit={valider}>
          <label>
            <span>Objectif mensuel (DH)</span>
            <input type="number" min="1000" step="1000" value={saisie} onChange={(e) => setSaisie(e.target.value)} autoFocus />
          </label>
          <div>
            <button type="submit" className="bouton-noir bouton-petit">Enregistrer</button>
            <button type="button" className="bouton-contour bouton-petit" onClick={() => setEdition(false)}>Annuler</button>
          </div>
        </form>
      ) : (
        <p className="jauge-texte">
          {atteint
            ? <>Objectif de <strong>{formatMontant(objectif)} DH</strong> atteint : bravo à l’équipe.</>
            : <>Il reste <strong>{formatMontant(reste)} DH</strong> pour atteindre l’objectif de {formatMontant(objectif)} DH.</>}
        </p>
      )}
    </section>
  );
}

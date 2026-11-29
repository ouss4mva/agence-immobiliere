import { useState } from "react";
import { formatMontant } from "../../utils/formatPrix";

// Histogramme en SVG : une barre par mois. Survol ou focus clavier pour lire la valeur exacte.
export default function GraphiqueBarres({ donnees, unite, objectif }) {
  const [actif, setActif] = useState(null);
  const largeur = 620;
  const hauteur = 250;
  const marge = { haut: 18, bas: 34, gauche: 8, droite: 8 };
  const zoneH = hauteur - marge.haut - marge.bas;
  const zoneL = largeur - marge.gauche - marge.droite;
  const max = Math.max(1, ...donnees.map((d) => d.valeur), objectif ?? 0);
  const pas = zoneL / donnees.length;
  const barre = Math.min(54, pas * 0.56);
  const y = (v) => marge.haut + zoneH - (v / max) * zoneH;
  const survol = actif != null ? donnees[actif] : null;

  return (
    <div className="graphique">
      <svg viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label="Évolution sur les six derniers mois">
        {[0, 0.5, 1].map((t) => (
          <line key={t} x1={marge.gauche} x2={largeur - marge.droite} y1={y(max * t)} y2={y(max * t)} className="graphique-grille" />
        ))}
        {objectif != null && objectif <= max && (
          <g>
            <line x1={marge.gauche} x2={largeur - marge.droite} y1={y(objectif)} y2={y(objectif)} className="graphique-objectif" />
            <text x={largeur - marge.droite} y={y(objectif) - 6} textAnchor="end" className="graphique-etiquette">Objectif mensuel</text>
          </g>
        )}
        {donnees.map((d, i) => {
          const x = marge.gauche + pas * i + (pas - barre) / 2;
          const h = Math.max(d.valeur > 0 ? 3 : 0, (d.valeur / max) * zoneH);
          return (
            <g key={d.cle} onMouseEnter={() => setActif(i)} onMouseLeave={() => setActif(null)}>
              <rect x={marge.gauche + pas * i} y={marge.haut} width={pas} height={zoneH + marge.bas} fill="transparent" />
              <rect
                x={x} y={marge.haut + zoneH - h} width={barre} height={h} rx="5"
                className={`graphique-barre${d.courant ? " courant" : ""}${actif === i ? " survol" : ""}`}
                style={{ animationDelay: `${i * 90}ms` }}
                tabIndex={0} role="img" aria-label={`${d.libelle} : ${formatMontant(d.valeur)} ${unite}`}
                onFocus={() => setActif(i)} onBlur={() => setActif(null)}
              />
              <text x={x + barre / 2} y={hauteur - 12} textAnchor="middle" className="graphique-mois">{d.libelle}</text>
            </g>
          );
        })}
      </svg>
      <p className="graphique-lecture" aria-live="polite">
        {survol
          ? <><strong>{survol.complet}</strong> : {formatMontant(survol.valeur)} {unite}</>
          : "Survolez une barre pour lire la valeur exacte."}
      </p>
    </div>
  );
}

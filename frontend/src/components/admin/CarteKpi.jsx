import { IconeTendanceBas, IconeTendanceHaut } from "../Icones";

// Indicateur clé : valeur principale, détail et variation (en %) par rapport à la période précédente
import Apparition from "../Apparition";

export default function CarteKpi({ icone, libelle, valeur, detail, variation }) {
  const aVariation = typeof variation === "number" && Number.isFinite(variation);
  const hausse = aVariation && variation >= 0;
  return (
    <Apparition as="article" className="kpi">
      <div className="kpi-tete">
        <span className="kpi-icone">{icone}</span>
        <h3>{libelle}</h3>
      </div>
      <p className="kpi-valeur">{valeur}</p>
      <p className="kpi-detail">
        {aVariation && (
          <span className={`kpi-variation ${hausse ? "hausse" : "baisse"}`}>
            {hausse ? <IconeTendanceHaut /> : <IconeTendanceBas />}
            {hausse ? "+" : ""}{Math.round(variation)} %
          </span>
        )}
        {detail}
      </p>
    </Apparition>
  );
}

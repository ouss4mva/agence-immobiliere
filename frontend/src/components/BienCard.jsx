import { Link } from "react-router-dom";
import ImageBien from "./ImageBien";
import { IconeBain, IconeCoeur, IconeImage, IconeLit, IconePosition, IconeSurface } from "./Icones";
import { formatMontant, libelleUnite } from "../utils/formatPrix";
import { libelleOperation } from "../utils/biens";

import Apparition from "./Apparition";

export default function BienCard({ bien, indice = 0 }) {
  const lien = `/biens/${bien.id}`;
  const lieu = bien.type && bien.ville ? `${bien.type} à ${bien.ville}` : bien.ville ?? bien.type;

  return (
    <Apparition as="article" className="bien-carte" delai={Math.min(indice, 5) * 70}>
      <Link to={lien} className="bien-carte-image" aria-label={`Voir ${bien.titre}`} tabIndex={-1}>
        <ImageBien src={bien.image} alt="" type={bien.type} graine={bien.id} />
        <span className={`pastille pastille-${bien.operation === "VENTE" ? "vente" : "location"}`}>{libelleOperation(bien.operation)}</span>
        {bien.nbPhotos > 1 && <span className="pastille-photos"><IconeImage />{bien.nbPhotos}</span>}
        {bien.coupDeCoeur && (
          <span className="pastille pastille-coeur"><IconeCoeur /> Coup de cœur</span>
        )}
      </Link>

      <div className="bien-carte-corps">
        <p className="bien-carte-prix">
          {formatMontant(bien.prix)} <span>DH {libelleUnite(bien.unite)}</span>
        </p>
        <h3 className="bien-carte-titre"><Link to={lien}>{bien.titre}</Link></h3>
        {lieu && <p className="bien-carte-lieu"><IconePosition />{lieu}</p>}

        <ul className="bien-carte-specs">
          {bien.surface != null && <li title="Surface"><IconeSurface />{bien.surface} m²</li>}
          {bien.chambres != null && <li title={`${bien.chambres} chambre${bien.chambres > 1 ? "s" : ""}`}><IconeLit />{bien.chambres}</li>}
          {bien.bains != null && <li title={`${bien.bains} salle${bien.bains > 1 ? "s" : ""} de bain`}><IconeBain />{bien.bains}</li>}
        </ul>
      </div>
    </Apparition>
  );
}

export function SqueletteCarte() {
  return (
    <div className="bien-carte squelette" aria-hidden="true">
      <div className="bien-carte-image" />
      <div className="bien-carte-corps">
        <span className="squelette-ligne large" />
        <span className="squelette-ligne" />
        <span className="squelette-ligne court" />
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import ImageBien from "../ImageBien";
import { IconeCoeur } from "../Icones";
import { formatMontant, libelleUnite } from "../../utils/formatPrix";
import { LIBELLES_DUREE } from "../../utils/biens";
import { STATUTS_LOCATION } from "../../utils/labels";

export default function CarteAdminBien({ bien, onStatut, onSupprimer, basePath = "/admin/locations", statuts = STATUTS_LOCATION }) {
  const photo = bien.photos?.[0]; // la photo principale vient en premier
  const lienModifier = `${basePath}/${bien.id}/modifier`;
  const lieu = [bien.type_bien?.libelle, bien.ville?.nom].filter(Boolean).join(" à ");

  return (
    <article className="carte-admin">
      <Link to={lienModifier} className="carte-admin-image" aria-label={`Modifier ${bien.titre}`}>
        <ImageBien src={photo?.url} alt="" type={bien.type_bien?.libelle} graine={bien.id} />
        {bien.est_vedette && <span className="pastille pastille-coeur"><IconeCoeur /> Coup de cœur</span>}
      </Link>

      <div className="carte-admin-texte">
        <h3>{bien.titre}</h3>
        {lieu && <p>{lieu}</p>}
        <p className="carte-admin-prix">
          {formatMontant(Number(bien.prix))} DH {libelleUnite(bien.unite_prix)}
          {bien.duree_location && <span>{LIBELLES_DUREE[bien.duree_location]}</span>}
        </p>
      </div>

      <select className={`etat-select etat-${bien.statut}`} aria-label="État du bien" value={bien.statut} onChange={(e) => onStatut(bien, e.target.value)}>
        {statuts.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
      </select>

      <div className="carte-admin-actions">
        <Link to={lienModifier} className="bouton-contour bouton-petit">Modifier</Link>
        <button type="button" className="bouton-contour bouton-petit danger" onClick={() => onSupprimer(bien)}>Supprimer</button>
      </div>
    </article>
  );
}

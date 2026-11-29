import { useRef } from "react";
import { Link } from "react-router-dom";
import Apparition from "./Apparition";
import BienCard, { SqueletteCarte } from "./BienCard";
import { IconeChevronDroite, IconeChevronGauche } from "./Icones";

// Rangée de biens à faire défiler (flèches + glissement tactile)
export default function CarrouselBiens({ titre, sousTitre, lien, biens, chargement = false, messageVide, ton = "neutre" }) {
  const piste = useRef(null);
  const defiler = (sens) => {
    const piste_ = piste.current;
    if (piste_) piste_.scrollBy({ left: sens * piste_.clientWidth * 0.85, behavior: "smooth" });
  };

  if (!chargement && biens.length === 0 && !messageVide) return null;

  return (
    <section className={`rangee rangee-${ton}`}>
      <div className="container">
        <Apparition className="rangee-entete">
          <div>
            <h2>{titre}</h2>
            {sousTitre && <p>{sousTitre}</p>}
          </div>
          <div className="rangee-outils">
            {lien && <Link to={lien} className="lien-fleche">Voir tout</Link>}
            {biens.length > 3 && (
              <div className="rangee-fleches">
                <button type="button" className="bouton-rond" aria-label="Biens précédents" onClick={() => defiler(-1)}><IconeChevronGauche /></button>
                <button type="button" className="bouton-rond" aria-label="Biens suivants" onClick={() => defiler(1)}><IconeChevronDroite /></button>
              </div>
            )}
          </div>
        </Apparition>

        {!chargement && biens.length === 0 ? (
          <p className="message-vide">{messageVide}</p>
        ) : (
          <div className="piste" ref={piste} tabIndex={0} aria-label={titre}>
            {chargement
              ? Array.from({ length: 4 }, (_, i) => <SqueletteCarte key={i} />)
              : biens.map((b, i) => <BienCard key={b.id} bien={b} indice={i} />)}
          </div>
        )}
      </div>
    </section>
  );
}

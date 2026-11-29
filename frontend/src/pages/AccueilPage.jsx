import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getBiensAccueil, getResume } from "../api/bienApi";
import { getRegions, getTypesBien, getVilles } from "../api/referentielApi";
import { useAuth } from "../context/AuthContext";
import BarreRecherche from "../components/BarreRecherche";
import CarrouselBiens from "../components/CarrouselBiens";
import ArchePhoto from "../components/ArchePhoto";
import ImageBien from "../components/ImageBien";
import { PHOTO_HERO } from "../data/photos";
import { formatMontant, libelleUnite } from "../utils/formatPrix";
import Apparition from "../components/Apparition";
import BandeauDefilant from "../components/BandeauDefilant";
import Compteur from "../components/Compteur";
import EtoilesFlottantes from "../components/EtoilesFlottantes";
import { IconeCalendrier, IconeCheck, IconeCle, IconeRecherche } from "../components/Icones";

const ASSURANCES = ["Visites sur rendez-vous", "Réservation en ligne des locations", "Suivi de vos demandes depuis votre compte"];

const ETAPES = [
  { icone: <IconeRecherche />, titre: "Trouvez", texte: "Filtrez par région, ville, type de bien et budget. Les résultats se mettent à jour à chaque critère." },
  { icone: <IconeCalendrier />, titre: "Visitez", texte: "Créez votre compte puis demandez une visite à la date et à l’heure qui vous conviennent." },
  { icone: <IconeCle />, titre: "Réservez ou concluez", texte: "Pour une location, réservez vos dates en ligne. Pour un achat, l’agence vous accompagne jusqu’à la signature." },
];

export default function AccueilPage() {
  const { user } = useAuth();
  const [donnees, setDonnees] = useState(null);
  const [resume, setResume] = useState(null);
  const [regions, setRegions] = useState([]);
  const [villes, setVilles] = useState([]);
  const [types, setTypes] = useState([]);

  useEffect(() => {
    Promise.all([getBiensAccueil("VENTE"), getBiensAccueil("LOCATION")]).then(([ventes, locations]) => setDonnees({ ventes, locations }));
    getResume().then(setResume);
    getRegions().then(setRegions);
    getVilles().then(setVilles);
    getTypesBien().then(setTypes);
  }, []);

  const coupsDeCoeur = useMemo(
    () => (donnees ? [...donnees.locations, ...donnees.ventes].filter((b) => b.coupDeCoeur) : []),
    [donnees]
  );
  const regionsAvecVilles = useMemo(
    () => regions.map((r) => ({ ...r, villes: villes.filter((v) => v.region_id === r.id).map((v) => v.nom) })).filter((r) => r.villes.length),
    [regions, villes]
  );
  const vedette = coupsDeCoeur[0];
  const chargement = donnees === null;

  return (
    <main>
      <section className="hero">
        <EtoilesFlottantes />
        <div className="container hero-grille">
          <div className="hero-texte">
            <h1>Un chez-vous à votre mesure, partout au Maroc</h1>
            <p className="hero-intro">
              Appartements, villas, riads et terrains : louez ou achetez avec une agence qui vous accompagne de la première visite à la remise des clés.
            </p>
            <ul className="hero-assurances">
              {ASSURANCES.map((a) => <li key={a}><IconeCheck />{a}</li>)}
            </ul>
          </div>
          <div className="hero-arche">
            <ArchePhoto src={PHOTO_HERO} alt="Villa méditerranéenne avec une porte en arche" parallaxe />
            {vedette && (
              <Link to={`/biens/${vedette.id}`} className="hero-carte-verre">
                <span className="hero-carte-image"><ImageBien src={vedette.image} alt="" type={vedette.type} graine={vedette.id} /></span>
                <span className="hero-carte-texte">
                  <small>Coup de cœur</small>
                  <strong>{vedette.titre}</strong>
                  <span>{formatMontant(vedette.prix)} DH {libelleUnite(vedette.unite)}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="container hero-recherche"><BarreRecherche /></div>

      {resume && resume.total > 0 && (
        <p className="container accroche-chiffres">
          <Compteur valeur={resume.total} /> biens disponibles en ce moment : <Link to="/biens?type_operation=LOCATION"><Compteur valeur={resume.locations} /> à louer</Link> et <Link to="/biens?type_operation=VENTE"><Compteur valeur={resume.ventes} /> à vendre</Link>.
        </p>
      )}

      <CarrouselBiens
        titre="Nos coups de cœur"
        sousTitre="Une sélection de biens choisis par l’agence."
        biens={coupsDeCoeur}
        chargement={chargement}
        ton="safran"
      />

      <BandeauDefilant mots={types.map((t) => t.libelle)} />
      <CarrouselBiens
        titre="À louer"
        sousTitre="Séjours courts ou baux longue durée."
        lien="/biens?type_operation=LOCATION"
        biens={donnees?.locations ?? []}
        chargement={chargement}
        messageVide="Aucun bien à louer pour le moment."
        ton="vert"
      />
      <CarrouselBiens
        titre="À vendre"
        sousTitre="Des biens à acheter pour y vivre ou investir."
        lien="/biens?type_operation=VENTE"
        biens={donnees?.ventes ?? []}
        chargement={chargement}
        messageVide="Aucun bien à vendre pour le moment."
        ton="neutre"
      />

      {regionsAvecVilles.length > 0 && (
        <section className="section regions">
          <div className="container">
            <Apparition className="rangee-entete"><div><h2>Explorer par région</h2><p>Choisissez la région qui vous intéresse pour voir ses biens disponibles.</p></div></Apparition>
            <ul className="regions-grille">
              {regionsAvecVilles.map((r, i) => (
                <Apparition as="li" key={r.id} delai={(i % 4) * 80}>
                  <Link to={`/biens?region_id=${r.id}`} className={`region-tuile ton-${i % 4}`}>
                    <strong>{r.nom}</strong>
                    <span>{r.villes.slice(0, 3).join(", ")}{r.villes.length > 3 ? "…" : ""}</span>
                  </Link>
                </Apparition>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section etapes">
        <div className="container">
          <Apparition><h2>Comment ça marche</h2></Apparition>
          <ol className="etapes-liste">
            {ETAPES.map((e, i) => (
              <Apparition as="li" key={e.titre} delai={i * 140}>
                <span className="etape-numero">{i + 1}</span>
                <span className="etape-icone">{e.icone}</span>
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </Apparition>
            ))}
          </ol>
        </div>
      </section>

      <section className="appel">
        <Apparition className="container appel-contenu">
          <div>
            <h2>{user ? "Retrouvez vos demandes en un coup d’œil" : "Gardez le fil de vos recherches"}</h2>
            <p>
              {user
                ? "Vos réservations et vos demandes de visite sont réunies dans votre espace personnel."
                : "Avec un compte, demandez des visites, réservez en ligne et suivez chaque demande depuis un seul endroit."}
            </p>
          </div>
          <Link to={user ? "/mon-compte" : "/inscription"} className="bouton-noir bouton-grand">{user ? "Ouvrir mon espace" : "Créer mon compte"}</Link>
        </Apparition>
      </section>
    </main>
  );
}

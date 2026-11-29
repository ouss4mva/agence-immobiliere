import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ChampFormulaire from "../components/ChampFormulaire";
import ImageBien from "../components/ImageBien";
import BienCard from "../components/BienCard";
import BadgeStatut from "../components/BadgeStatut";
import {
  IconeBain, IconeCalendrier, IconeChevronDroite, IconeChevronGauche, IconeCle, IconeCoeur,
  IconeLit, IconeMaison, IconePosition, IconeSurface,
} from "../components/Icones";
import { useAuth } from "../context/AuthContext";
import { getBien, getBiens } from "../api/bienApi";
import { creerReservation } from "../api/reservationApi";
import { creerReunion } from "../api/reunionApi";
import { formatMontant, libelleUnite } from "../utils/formatPrix";
import { extraireErreurs, messageErreur } from "../utils/erreurs";
import { LIBELLES_DUREE, estimerPrixTotal, libelleOperation, pluriel } from "../utils/biens";
import { aujourdhui, ajouterJours, joursEntre } from "../utils/dates";

const VIDE_RESERVATION = { date_debut: "", date_fin: "", nb_personnes: 1 };
const VIDE_REUNION = { date_heure: "", message: "" };

export default function BienDetailPage() {
  const { id } = useParams();
  const [charge, setCharge] = useState({ id: null, bien: null, erreur: "" });

  useEffect(() => {
    let actif = true;
    getBien(id)
      .then((bien) => { if (actif) setCharge({ id, bien, erreur: "" }); })
      .catch(() => { if (actif) setCharge({ id, bien: null, erreur: "Ce bien est introuvable." }); });
    return () => { actif = false; };
  }, [id]);

  if (charge.id !== id) {
    return (
      <main className="container bien-detail" aria-busy="true">
        <div className="squelette-detail" />
      </main>
    );
  }
  if (charge.erreur || !charge.bien) {
    return (
      <main className="container page-vide">
        <h1>Bien introuvable</h1>
        <p>{charge.erreur || "Ce bien n’existe plus ou n’est plus visible."}</p>
        <Link to="/biens" className="bouton-plein bouton-auto">Voir tous les biens</Link>
      </main>
    );
  }
  return <DetailBien key={charge.bien.id} bien={charge.bien} />;
}

// Sans photo, des photos réelles d'un bien du même type remplacent la galerie
function Galerie({ photos: photosBien, titre, type, graine }) {
  const [index, setIndex] = useState(0);
  const photos = photosBien.length ? photosBien : [0, 1, 2, 3].map((i) => ({ id: `exemple-${i}`, url: null, variante: i }));
  const total = photos.length;
  const aller = (i) => setIndex((i + total) % total);
  const actuelle = photos[index];

  const clavier = (e) => {
    if (e.key === "ArrowRight") aller(index + 1);
    if (e.key === "ArrowLeft") aller(index - 1);
  };

  return (
    <div className="galerie" tabIndex={0} onKeyDown={clavier} aria-label={`Photos de ${titre}`}>
      <div className="galerie-principale">
        <ImageBien src={actuelle?.url} alt={`${titre}, photo ${index + 1} sur ${Math.max(total, 1)}`} type={type} graine={graine} variante={actuelle?.variante ?? 0} />
        {!photosBien.length && <span className="galerie-note">Photos d’illustration : les photos de ce bien arrivent bientôt.</span>}
        {total > 1 && (
          <>
            <button type="button" className="bouton-rond galerie-fleche gauche" aria-label="Photo précédente" onClick={() => aller(index - 1)}><IconeChevronGauche /></button>
            <button type="button" className="bouton-rond galerie-fleche droite" aria-label="Photo suivante" onClick={() => aller(index + 1)}><IconeChevronDroite /></button>
            <span className="galerie-compteur">{index + 1} / {total}</span>
          </>
        )}
      </div>
      {total > 1 && (
        <ul className="galerie-vignettes">
          {photos.map((p, i) => (
            <li key={p.id}>
              <button type="button" className={i === index ? "actif" : ""} aria-label={`Afficher la photo ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)}>
                <ImageBien src={p.url} alt="" type={type} graine={graine} variante={p.variante ?? 0} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DetailBien({ bien }) {
  const location = useLocation();
  const { user } = useAuth();
  const location_ = bien.type_operation === "LOCATION";
  const disponible = bien.statut === "DISPONIBLE";

  const [onglet, setOnglet] = useState(location_ ? "reserver" : "visite");
  const [formReservation, setFormReservation] = useState(VIDE_RESERVATION);
  const [erreursReservation, setErreursReservation] = useState({});
  const [retourReservation, setRetourReservation] = useState(null);
  const [envoiReservation, setEnvoiReservation] = useState(false);

  const [formReunion, setFormReunion] = useState(VIDE_REUNION);
  const [erreursReunion, setErreursReunion] = useState({});
  const [retourReunion, setRetourReunion] = useState(null);
  const [envoiReunion, setEnvoiReunion] = useState(false);

  const [similaires, setSimilaires] = useState([]);
  useEffect(() => {
    let actif = true;
    getBiens({ type_operation: bien.type_operation, par_page: 12 }).then((liste) => {
      if (!actif) return;
      const score = (b) => (b.villeId === bien.ville_id ? 2 : 0) + (b.type === bien.type_bien?.libelle ? 1 : 0);
      setSimilaires(liste.filter((b) => b.id !== bien.id).sort((a, b) => score(b) - score(a)).slice(0, 3));
    });
    return () => { actif = false; };
  }, [bien]);

  const estimation = useMemo(() => {
    const { date_debut: d, date_fin: f } = formReservation;
    if (!location_ || !d || !f || f <= d) return null;
    return { nuits: joursEntre(d, f), total: estimerPrixTotal(bien, d, f) };
  }, [formReservation, bien, location_]);

  const soumettreReservation = async (e) => {
    e.preventDefault();
    setRetourReservation(null);
    setErreursReservation({});
    setEnvoiReservation(true);
    try {
      await creerReservation({ bien_id: bien.id, ...formReservation });
      setRetourReservation({ ok: true, texte: "Réservation confirmée !" });
      setFormReservation(VIDE_RESERVATION);
    } catch (err) {
      const erreursApi = extraireErreurs(err);
      if (Object.keys(erreursApi).length) setErreursReservation(erreursApi);
      else setRetourReservation({ ok: false, texte: err.response?.data?.message ?? messageErreur(err) });
    } finally {
      setEnvoiReservation(false);
    }
  };

  const soumettreReunion = async (e) => {
    e.preventDefault();
    setRetourReunion(null);
    setErreursReunion({});
    setEnvoiReunion(true);
    try {
      await creerReunion({ bien_id: bien.id, ...formReunion });
      setRetourReunion({ ok: true, texte: "Demande de visite envoyée !" });
      setFormReunion(VIDE_REUNION);
    } catch (err) {
      const erreursApi = extraireErreurs(err);
      if (Object.keys(erreursApi).length) setErreursReunion(erreursApi);
      else setRetourReunion({ ok: false, texte: err.response?.data?.message ?? messageErreur(err) });
    } finally {
      setEnvoiReunion(false);
    }
  };

  const caracteristiques = [
    { icone: <IconeMaison />, libelle: "Type de bien", valeur: bien.type_bien?.libelle },
    { icone: <IconePosition />, libelle: "Ville", valeur: bien.ville?.nom },
    { icone: <IconeSurface />, libelle: "Surface", valeur: bien.surface_m2 ? `${Number(bien.surface_m2)} m²` : null },
    { icone: <IconeLit />, libelle: "Chambres", valeur: bien.nb_chambres != null ? bien.nb_chambres : null },
    { icone: <IconeBain />, libelle: "Salles de bain", valeur: bien.nb_salles_bain != null ? bien.nb_salles_bain : null },
    { icone: <IconeCle />, libelle: "Durée de location", valeur: LIBELLES_DUREE[bien.duree_location] },
  ].filter((c) => c.valeur != null && c.valeur !== "");

  const demain = ajouterJours(aujourdhui(), 1);

  return (
    <main className="container bien-detail">
      <nav className="fil-ariane" aria-label="Fil d’Ariane">
        <Link to="/">Accueil</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/biens?type_operation=${bien.type_operation}`}>{location_ ? "Biens à louer" : "Biens à vendre"}</Link>
      </nav>

      <div className="detail-entete">
        <div>
          <div className="detail-pastilles">
            <span className={`pastille pastille-${location_ ? "location" : "vente"} pastille-ligne`}>{libelleOperation(bien.type_operation)}</span>
            {bien.est_vedette && <span className="pastille pastille-coeur pastille-ligne"><IconeCoeur /> Coup de cœur</span>}
            {!disponible && <BadgeStatut statut={bien.statut} />}
          </div>
          <h1>{bien.titre}</h1>
          <p className="detail-lieu">
            <IconePosition />
            {[bien.adresse, bien.ville?.nom].filter(Boolean).join(", ")}
          </p>
        </div>
      </div>

      <div className="detail-grille">
        <div className="detail-principal">
          <Galerie photos={bien.photos ?? []} titre={bien.titre} type={bien.type_bien?.libelle} graine={bien.id} />

          {caracteristiques.length > 0 && (
            <section className="detail-section" aria-labelledby="titre-carac">
              <h2 id="titre-carac">Caractéristiques</h2>
              <dl className="caracteristiques">
                {caracteristiques.map((c) => (
                  <div key={c.libelle}>
                    <dt>{c.icone}{c.libelle}</dt>
                    <dd>{c.valeur}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {bien.description && (
            <section className="detail-section" aria-labelledby="titre-desc">
              <h2 id="titre-desc">Description</h2>
              <p className="detail-description">{bien.description}</p>
            </section>
          )}
        </div>

        <aside className="detail-reservation" aria-label="Réserver ou visiter">
          <p className="detail-prix">
            {formatMontant(Number(bien.prix))} <span>DH {libelleUnite(bien.unite_prix)}</span>
          </p>

          {!disponible && <p className="alerte-info">Ce bien n’est plus disponible actuellement.</p>}

          {disponible && !user && (
            <div className="detail-connexion">
              <p>Connectez-vous pour {location_ ? "réserver ce bien ou " : ""}planifier une visite.</p>
              <Link to="/connexion" state={{ from: location.pathname }} className="bouton-noir">Se connecter</Link>
              <Link to="/inscription" state={{ from: location.pathname }} className="bouton-contour">Créer un compte</Link>
            </div>
          )}

          {disponible && user && (
            <>
              {location_ && (
                <div className="onglets-formulaire" role="tablist">
                  <button type="button" role="tab" aria-selected={onglet === "reserver"} className={onglet === "reserver" ? "actif" : ""} onClick={() => setOnglet("reserver")}><IconeCalendrier />Réserver</button>
                  <button type="button" role="tab" aria-selected={onglet === "visite"} className={onglet === "visite" ? "actif" : ""} onClick={() => setOnglet("visite")}><IconeCle />Visiter</button>
                </div>
              )}

              {location_ && onglet === "reserver" && (
                <form onSubmit={soumettreReservation} noValidate className="formulaire-compact">
                  <div className="formulaire-duo">
                    <ChampFormulaire label="Arrivée" nom="date_debut" type="date" min={aujourdhui()} valeur={formReservation.date_debut}
                      onChange={(e) => setFormReservation({ ...formReservation, date_debut: e.target.value })} erreur={erreursReservation.date_debut} />
                    <ChampFormulaire label="Départ" nom="date_fin" type="date" min={formReservation.date_debut ? ajouterJours(formReservation.date_debut, 1) : demain} valeur={formReservation.date_fin}
                      onChange={(e) => setFormReservation({ ...formReservation, date_fin: e.target.value })} erreur={erreursReservation.date_fin} />
                  </div>
                  <ChampFormulaire label="Nombre de personnes" nom="nb_personnes" type="number" min="1" max="50" valeur={formReservation.nb_personnes}
                    onChange={(e) => setFormReservation({ ...formReservation, nb_personnes: e.target.value })} erreur={erreursReservation.nb_personnes} />
                  {erreursReservation.bien_id && <p className="alerte-erreur">{erreursReservation.bien_id}</p>}

                  {estimation && (
                    <div className="estimation" aria-live="polite">
                      <span>{pluriel(estimation.nuits, "nuit")}</span>
                      <strong>{formatMontant(estimation.total)} DH</strong>
                      <small>Estimation. Le montant final est calculé à la confirmation.</small>
                    </div>
                  )}
                  {retourReservation && (
                    <p className={retourReservation.ok ? "alerte-info" : "alerte-erreur"} role="status">
                      {retourReservation.texte} {retourReservation.ok && <Link to="/mon-compte">Voir mes réservations</Link>}
                    </p>
                  )}
                  <button type="submit" className="bouton-noir bouton-bloc" disabled={envoiReservation}>{envoiReservation ? "Envoi…" : "Réserver ce bien"}</button>
                </form>
              )}

              {(!location_ || onglet === "visite") && (
                <form onSubmit={soumettreReunion} noValidate className="formulaire-compact">
                  <ChampFormulaire label="Date et heure de la visite" nom="date_heure" type="datetime-local" valeur={formReunion.date_heure}
                    onChange={(e) => setFormReunion({ ...formReunion, date_heure: e.target.value })} erreur={erreursReunion.date_heure} />
                  <ChampFormulaire label="Message (facultatif)" nom="message" multiligne rows={3} valeur={formReunion.message}
                    onChange={(e) => setFormReunion({ ...formReunion, message: e.target.value })} erreur={erreursReunion.message} />
                  {retourReunion && (
                    <p className={retourReunion.ok ? "alerte-info" : "alerte-erreur"} role="status">
                      {retourReunion.texte} {retourReunion.ok && <Link to="/mon-compte">Voir mes visites</Link>}
                    </p>
                  )}
                  <button type="submit" className="bouton-noir bouton-bloc" disabled={envoiReunion}>{envoiReunion ? "Envoi…" : "Demander une visite"}</button>
                </form>
              )}
            </>
          )}
        </aside>
      </div>

      {similaires.length > 0 && (
        <section className="detail-similaires" aria-labelledby="titre-similaires">
          <h2 id="titre-similaires">Ces biens pourraient aussi vous plaire</h2>
          <div className="grille-biens">{similaires.map((b) => <BienCard key={b.id} bien={b} />)}</div>
        </section>
      )}
    </main>
  );
}

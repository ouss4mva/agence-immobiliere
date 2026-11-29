import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { annulerReservation, mesReservations } from "../api/reservationApi";
import { annulerReunion, mesReunions } from "../api/reunionApi";
import BadgeStatut from "../components/BadgeStatut";
import ImageBien from "../components/ImageBien";
import { IconeCalendrier, IconeCle } from "../components/Icones";
import { formatMontant } from "../utils/formatPrix";
import { formatDate, formatDateHeure } from "../utils/dates";
import { messageErreur } from "../utils/erreurs";

const photoDe = (bien) => (bien?.photos?.find((p) => p.est_principale) ?? bien?.photos?.[0])?.url;

function LigneCompte({ bien, titre, detail, statut, onAnnuler }) {
  return (
    <article className="ligne-compte">
      <Link to={`/biens/${bien?.id}`} className="ligne-compte-image" tabIndex={-1} aria-hidden="true">
        <ImageBien src={photoDe(bien)} alt="" type={bien?.type_bien?.libelle} graine={bien?.id} />
      </Link>
      <div className="ligne-compte-texte">
        <h3><Link to={`/biens/${bien?.id}`}>{bien?.titre ?? "Bien supprimé"}</Link></h3>
        <p className="ligne-compte-titre">{titre}</p>
        <p className="ligne-compte-detail">{detail}</p>
      </div>
      <div className="ligne-compte-actions">
        <BadgeStatut statut={statut} />
        {onAnnuler && statut === "CONFIRMEE" && (
          <button type="button" className="bouton-contour bouton-petit danger" onClick={onAnnuler}>Annuler</button>
        )}
      </div>
    </article>
  );
}

export default function MonComptePage() {
  const { user, chargement } = useAuth();
  const location = useLocation();
  const [reservations, setReservations] = useState([]);
  const [reunions, setReunions] = useState([]);
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (!user) return;
    Promise.all([mesReservations(), mesReunions()])
      .then(([r, m]) => {
        setReservations(r);
        setReunions(m);
        setCharge(true);
      })
      .catch((err) => { setErreur(messageErreur(err)); setCharge(true); });
  }, [user]);

  if (chargement) return null;
  if (!user) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;

  const annulerUneReservation = async (id) => {
    if (!window.confirm("Annuler cette réservation ?")) return;
    setErreur("");
    try {
      await annulerReservation(id);
      setReservations(reservations.map((r) => (r.id === id ? { ...r, statut: "ANNULEE" } : r)));
    } catch (err) {
      setErreur(messageErreur(err));
    }
  };

  const annulerUneReunion = async (id) => {
    if (!window.confirm("Annuler cette visite ?")) return;
    setErreur("");
    try {
      await annulerReunion(id);
      setReunions(reunions.map((r) => (r.id === id ? { ...r, statut: "ANNULEE" } : r)));
    } catch (err) {
      setErreur(messageErreur(err));
    }
  };

  const reservationsActives = reservations.filter((r) => r.statut === "CONFIRMEE").length;
  const visitesActives = reunions.filter((r) => r.statut === "CONFIRMEE").length;

  return (
    <main className="container compte-page">
      <header className="compte-entete">
        <span className="avatar avatar-grand" aria-hidden="true">{`${user.prenom?.[0] ?? ""}${user.nom?.[0] ?? ""}`.toUpperCase()}</span>
        <div>
          <h1>{user.civilite === "MME" ? "Madame" : "Monsieur"} {user.nom}</h1>
          <p>{user.email}{user.telephone ? `, ${user.telephone}` : ""}</p>
        </div>
        <dl className="compte-chiffres">
          <div><dt>Réservations actives</dt><dd>{charge ? reservationsActives : "–"}</dd></div>
          <div><dt>Visites à venir</dt><dd>{charge ? visitesActives : "–"}</dd></div>
        </dl>
      </header>

      {erreur && <p className="alerte-erreur">{erreur}</p>}

      <section className="compte-section" aria-labelledby="titre-reservations">
        <h2 id="titre-reservations"><IconeCalendrier />Mes réservations</h2>
        {charge && reservations.length === 0 && (
          <div className="etat-vide etat-vide-petit">
            <p>Vous n’avez pas encore réservé de bien.</p>
            <Link to="/biens?type_operation=LOCATION" className="bouton-contour bouton-auto">Découvrir les locations</Link>
          </div>
        )}
        {reservations.map((r) => (
          <LigneCompte
            key={r.id}
            bien={r.bien}
            titre={`Du ${formatDate(r.date_debut)} au ${formatDate(r.date_fin)}`}
            detail={`${r.nb_personnes} personne${r.nb_personnes > 1 ? "s" : ""}, ${formatMontant(Number(r.prix_total))} DH au total`}
            statut={r.statut}
            onAnnuler={() => annulerUneReservation(r.id)}
          />
        ))}
      </section>

      <section className="compte-section" aria-labelledby="titre-visites">
        <h2 id="titre-visites"><IconeCle />Mes visites</h2>
        {charge && reunions.length === 0 && (
          <div className="etat-vide etat-vide-petit">
            <p>Aucune visite planifiée pour le moment.</p>
            <Link to="/biens" className="bouton-contour bouton-auto">Parcourir les biens</Link>
          </div>
        )}
        {reunions.map((r) => (
          <LigneCompte
            key={r.id}
            bien={r.bien}
            titre={formatDateHeure(r.date_heure)}
            detail={r.message ? `Votre message : « ${r.message} »` : "Sans message"}
            statut={r.statut}
            onAnnuler={() => annulerUneReunion(r.id)}
          />
        ))}
      </section>
    </main>
  );
}

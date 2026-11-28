import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ChampFormulaire from "../components/ChampFormulaire";
import { useAuth } from "../context/AuthContext";
import { getBien } from "../api/bienApi";
import { creerReservation } from "../api/reservationApi";
import { creerReunion } from "../api/reunionApi";
import { formatPrix } from "../utils/formatPrix";
import { extraireErreurs, messageErreur } from "../utils/erreurs";

const VIDE_RESERVATION = { date_debut: "", date_fin: "", nb_personnes: 1 };
const VIDE_REUNION = { date_heure: "", message: "" };

export default function BienDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();

  const [bien, setBien] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [formReservation, setFormReservation] = useState(VIDE_RESERVATION);
  const [erreursReservation, setErreursReservation] = useState({});
  const [messageReservation, setMessageReservation] = useState("");
  const [envoiReservation, setEnvoiReservation] = useState(false);

  const [formReunion, setFormReunion] = useState(VIDE_REUNION);
  const [erreursReunion, setErreursReunion] = useState({});
  const [messageReunion, setMessageReunion] = useState("");
  const [envoiReunion, setEnvoiReunion] = useState(false);

  useEffect(() => {
    getBien(id)
      .then(setBien)
      .catch(() => setErreur("Ce bien est introuvable."))
      .finally(() => setChargement(false));
  }, [id]);

  if (chargement) return null;
  if (erreur || !bien) return <main className="container"><p className="alerte-erreur">{erreur || "Ce bien est introuvable."}</p></main>;

  const photo = bien.photos?.[0];
  const disponible = bien.statut === "DISPONIBLE";

  const soumettreReservation = async (e) => {
    e.preventDefault();
    setMessageReservation("");
    setErreursReservation({});
    setEnvoiReservation(true);
    try {
      await creerReservation({ bien_id: bien.id, ...formReservation });
      setMessageReservation("Réservation confirmée !");
      setFormReservation(VIDE_RESERVATION);
    } catch (err) {
      const erreursApi = extraireErreurs(err);
      if (Object.keys(erreursApi).length) setErreursReservation(erreursApi);
      else setMessageReservation(err.response?.data?.message ?? messageErreur(err));
    } finally {
      setEnvoiReservation(false);
    }
  };

  const soumettreReunion = async (e) => {
    e.preventDefault();
    setMessageReunion("");
    setErreursReunion({});
    setEnvoiReunion(true);
    try {
      await creerReunion({ bien_id: bien.id, ...formReunion });
      setMessageReunion("Demande de visite envoyée !");
      setFormReunion(VIDE_REUNION);
    } catch (err) {
      const erreursApi = extraireErreurs(err);
      if (Object.keys(erreursApi).length) setErreursReunion(erreursApi);
      else setMessageReunion(err.response?.data?.message ?? messageErreur(err));
    } finally {
      setEnvoiReunion(false);
    }
  };

  return (
    <main className="container bien-detail">
      <div className="carte-image bien-detail-image">
        {photo && <img src={photo.url} alt={bien.titre} />}
      </div>

      <h1>{bien.titre}</h1>
      <p className="bien-detail-sous-titre">
        {[bien.type_bien?.libelle, bien.ville?.nom].filter(Boolean).join(" · ")}
        {bien.adresse && ` — ${bien.adresse}`}
      </p>
      <p className="bien-detail-prix">{formatPrix(Number(bien.prix), bien.unite_prix)}</p>

      <ul className="bien-detail-infos">
        {bien.surface_m2 && <li>{bien.surface_m2} m²</li>}
        {bien.nb_chambres != null && <li>{bien.nb_chambres} chambre{bien.nb_chambres > 1 ? "s" : ""}</li>}
        {bien.nb_salles_bain != null && <li>{bien.nb_salles_bain} salle{bien.nb_salles_bain > 1 ? "s" : ""} de bain</li>}
        <li>{bien.type_operation === "VENTE" ? "À vendre" : "À louer"}</li>
      </ul>

      {bien.description && <p className="bien-detail-description">{bien.description}</p>}

      {!disponible && <p className="alerte-info">Ce bien n'est plus disponible actuellement.</p>}

      {disponible && !user && (
        <p className="alerte-info">
          <Link to="/connexion" state={{ from: location.pathname }}>Connectez-vous</Link> pour réserver ou planifier une visite.
        </p>
      )}

      {disponible && user && (
        <div className="bien-detail-actions">
          {bien.type_operation === "LOCATION" && (
            <section className="auth-carte">
              <h2>Réserver ce bien</h2>
              <form onSubmit={soumettreReservation} noValidate>
                <div className="auth-grille">
                  <ChampFormulaire label="Arrivée" nom="date_debut" type="date" valeur={formReservation.date_debut}
                    onChange={(e) => setFormReservation({ ...formReservation, date_debut: e.target.value })}
                    erreur={erreursReservation.date_debut} />
                  <ChampFormulaire label="Départ" nom="date_fin" type="date" valeur={formReservation.date_fin}
                    onChange={(e) => setFormReservation({ ...formReservation, date_fin: e.target.value })}
                    erreur={erreursReservation.date_fin} />
                  <ChampFormulaire label="Nombre de personnes" nom="nb_personnes" type="number" min="1" valeur={formReservation.nb_personnes}
                    onChange={(e) => setFormReservation({ ...formReservation, nb_personnes: e.target.value })}
                    erreur={erreursReservation.nb_personnes} />
                </div>
                {messageReservation && <p className={messageReservation.includes("confirmée") ? "alerte-info" : "alerte-erreur"}>{messageReservation}</p>}
                <button type="submit" className="bouton-plein" disabled={envoiReservation}>{envoiReservation ? "Envoi…" : "Réserver"}</button>
              </form>
            </section>
          )}

          <section className="auth-carte">
            <h2>Planifier une visite</h2>
            <form onSubmit={soumettreReunion} noValidate>
              <div className="auth-grille">
                <ChampFormulaire label="Date et heure" nom="date_heure" type="datetime-local" valeur={formReunion.date_heure}
                  onChange={(e) => setFormReunion({ ...formReunion, date_heure: e.target.value })}
                  erreur={erreursReunion.date_heure} />
                <ChampFormulaire label="Message (optionnel)" nom="message" className="pleine" multiligne valeur={formReunion.message}
                  onChange={(e) => setFormReunion({ ...formReunion, message: e.target.value })}
                  erreur={erreursReunion.message} />
              </div>
              {messageReunion && <p className={messageReunion.includes("envoyée") ? "alerte-info" : "alerte-erreur"}>{messageReunion}</p>}
              <button type="submit" className="bouton-plein" disabled={envoiReunion}>{envoiReunion ? "Envoi…" : "Demander une visite"}</button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

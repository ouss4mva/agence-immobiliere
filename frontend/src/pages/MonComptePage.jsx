import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { annulerReservation, mesReservations } from "../api/reservationApi";
import { annulerReunion, mesReunions } from "../api/reunionApi";
import { formatPrix } from "../utils/formatPrix";

export default function MonComptePage() {
  const { user, chargement } = useAuth();
  const location = useLocation();
  const [reservations, setReservations] = useState([]);
  const [reunions, setReunions] = useState([]);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([mesReservations(), mesReunions()]).then(([r, m]) => {
      setReservations(r);
      setReunions(m);
      setCharge(true);
    });
  }, [user]);

  if (chargement) return null;
  if (!user) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;

  const annulerUneReservation = async (id) => {
    await annulerReservation(id);
    setReservations(reservations.map((r) => (r.id === id ? { ...r, statut: "ANNULEE" } : r)));
  };

  const annulerUneReunion = async (id) => {
    await annulerReunion(id);
    setReunions(reunions.map((r) => (r.id === id ? { ...r, statut: "ANNULEE" } : r)));
  };

  return (
    <main className="container">
      <h1>Mon compte</h1>
      <p>{user.prenom} {user.nom} — {user.email}</p>

      <h2 className="auth-section">Mes réservations</h2>
      {charge && reservations.length === 0 && <p className="message-vide">Aucune réservation.</p>}
      {reservations.map((r) => (
        <article key={r.id} className="carte-compte">
          <div>
            <Link to={`/biens/${r.bien?.id}`}>{r.bien?.titre}</Link>
            <p>{r.date_debut} → {r.date_fin} · {formatPrix(Number(r.prix_total))} · {r.statut}</p>
          </div>
          {r.statut === "CONFIRMEE" && (
            <button type="button" className="bouton-contour danger" onClick={() => annulerUneReservation(r.id)}>Annuler</button>
          )}
        </article>
      ))}

      <h2 className="auth-section">Mes visites</h2>
      {charge && reunions.length === 0 && <p className="message-vide">Aucune visite planifiée.</p>}
      {reunions.map((r) => (
        <article key={r.id} className="carte-compte">
          <div>
            <Link to={`/biens/${r.bien?.id}`}>{r.bien?.titre}</Link>
            <p>{new Date(r.date_heure).toLocaleString("fr-FR")} · {r.statut}</p>
          </div>
          {r.statut === "CONFIRMEE" && (
            <button type="button" className="bouton-contour danger" onClick={() => annulerUneReunion(r.id)}>Annuler</button>
          )}
        </article>
      ))}
    </main>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { changerStatutReservation, listerReservationsAdmin } from "../../api/reservationApi";
import { formatPrix } from "../../utils/formatPrix";
import { STATUTS_RESERVATION } from "../../utils/labels";

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    listerReservationsAdmin()
      .then(setReservations)
      .catch(() => setErreur("Impossible de charger les réservations."))
      .finally(() => setChargement(false));
  }, []);

  const changerStatut = async (reservation, statut) => {
    setErreur("");
    try {
      const maj = await changerStatutReservation(reservation.id, statut);
      setReservations(reservations.map((r) => (r.id === reservation.id ? maj : r)));
    } catch {
      setErreur("Changement d'état impossible.");
    }
  };

  return (
    <main className="container admin">
      <div className="admin-entete">
        <h1>Réservations</h1>
        {!chargement && <p>{reservations.length} réservation{reservations.length > 1 ? "s" : ""}</p>}
      </div>

      {erreur && <p className="alerte-erreur">{erreur}</p>}
      {!chargement && !erreur && reservations.length === 0 && <p className="message-vide">Aucune réservation pour le moment.</p>}

      {reservations.length > 0 && (
        <table className="table-admin">
          <thead>
            <tr>
              <th>Bien</th>
              <th>Client</th>
              <th>Dates</th>
              <th>Personnes</th>
              <th>Prix total</th>
              <th>État</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id}>
                <td><Link to={`/biens/${r.bien?.id}`}>{r.bien?.titre}</Link></td>
                <td>{r.user ? `${r.user.prenom} ${r.user.nom}` : "—"}</td>
                <td>{r.date_debut} → {r.date_fin}</td>
                <td>{r.nb_personnes}</td>
                <td>{formatPrix(Number(r.prix_total))}</td>
                <td>
                  <select value={r.statut} onChange={(e) => changerStatut(r, e.target.value)}>
                    {STATUTS_RESERVATION.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

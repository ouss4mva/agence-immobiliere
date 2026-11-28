import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { changerStatutReunion, listerReunionsAdmin } from "../../api/reunionApi";
import { STATUTS_REUNION } from "../../utils/labels";

export default function AdminReunionsPage() {
  const [reunions, setReunions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    listerReunionsAdmin()
      .then(setReunions)
      .catch(() => setErreur("Impossible de charger les visites."))
      .finally(() => setChargement(false));
  }, []);

  const changerStatut = async (reunion, statut) => {
    setErreur("");
    try {
      const maj = await changerStatutReunion(reunion.id, statut);
      setReunions(reunions.map((r) => (r.id === reunion.id ? maj : r)));
    } catch {
      setErreur("Changement d'état impossible.");
    }
  };

  return (
    <main className="container admin">
      <div className="admin-entete">
        <h1>Demandes de visite</h1>
        {!chargement && <p>{reunions.length} demande{reunions.length > 1 ? "s" : ""}</p>}
      </div>

      {erreur && <p className="alerte-erreur">{erreur}</p>}
      {!chargement && !erreur && reunions.length === 0 && <p className="message-vide">Aucune demande de visite pour le moment.</p>}

      {reunions.length > 0 && (
        <table className="table-admin">
          <thead>
            <tr>
              <th>Bien</th>
              <th>Client</th>
              <th>Date</th>
              <th>Message</th>
              <th>État</th>
            </tr>
          </thead>
          <tbody>
            {reunions.map((r) => (
              <tr key={r.id}>
                <td><Link to={`/biens/${r.bien?.id}`}>{r.bien?.titre}</Link></td>
                <td>{r.user ? `${r.user.prenom} ${r.user.nom}` : "—"}</td>
                <td>{new Date(r.date_heure).toLocaleString("fr-FR")}</td>
                <td>{r.message || "—"}</td>
                <td>
                  <select value={r.statut} onChange={(e) => changerStatut(r, e.target.value)}>
                    {STATUTS_REUNION.map((s) => <option key={s.valeur} value={s.valeur}>{s.label}</option>)}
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

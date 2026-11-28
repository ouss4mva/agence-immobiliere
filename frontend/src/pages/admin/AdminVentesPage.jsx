import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CarteAdminBien from "../../components/admin/CarteAdminBien";
import { changerStatutVente, listerVentes, supprimerVente } from "../../api/adminVenteApi";
import { STATUTS_VENTE } from "../../utils/labels";

export default function AdminVentesPage() {
  const [biens, setBiens] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    listerVentes()
      .then(setBiens)
      .catch(() => setErreur("Impossible de charger les biens."))
      .finally(() => setChargement(false));
  }, []);

  const changerStatut = async (bien, statut) => {
    setErreur("");
    try {
      const maj = await changerStatutVente(bien.id, statut);
      setBiens(biens.map((b) => (b.id === bien.id ? maj : b)));
    } catch (err) {
      setErreur(err.response?.data?.message ?? "Changement d'état impossible.");
    }
  };

  const supprimer = async (bien) => {
    if (!window.confirm(`Supprimer « ${bien.titre} » ? Cette action est définitive.`)) return;
    setErreur("");
    try {
      await supprimerVente(bien.id);
      setBiens(biens.filter((b) => b.id !== bien.id));
    } catch (err) {
      setErreur(err.response?.data?.message ?? "Suppression impossible.");
    }
  };

  return (
    <main className="container admin">
      <div className="admin-entete">
        <div>
          <h1>Biens à vendre</h1>
          {!chargement && <p>{biens.length} bien{biens.length > 1 ? "s" : ""}</p>}
        </div>
        <Link to="/admin/ventes/nouveau" className="bouton-noir">Ajouter un bien</Link>
      </div>

      {erreur && <p className="alerte-erreur">{erreur}</p>}
      {!chargement && !erreur && biens.length === 0 && <p className="message-vide">Aucun bien à vendre pour le moment.</p>}

      {biens.length > 0 && (
        <div className="piste">
          {biens.map((bien) => (
            <CarteAdminBien
              key={bien.id}
              bien={bien}
              onStatut={changerStatut}
              onSupprimer={supprimer}
              basePath="/admin/ventes"
              statuts={STATUTS_VENTE}
            />
          ))}
        </div>
      )}
    </main>
  );
}

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import SilhouetteMedina from "./SilhouetteMedina";
import { NOM_AGENCE } from "../config";

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="pied">
      <SilhouetteMedina />
      <div className="pied-corps">
      <div className="container pied-grille">
        <div className="pied-marque">
          <Logo clair />
          <p>
            Location et vente d’appartements, villas, riads, terrains et locaux partout au Maroc.
            Visites sur rendez-vous, réservation en ligne et suivi de vos demandes.
          </p>
        </div>

        <nav aria-label="Biens">
          <h2>Les biens</h2>
          <ul>
            <li><Link to="/biens">Tous les biens</Link></li>
            <li><Link to="/biens?type_operation=LOCATION">Biens à louer</Link></li>
            <li><Link to="/biens?type_operation=VENTE">Biens à vendre</Link></li>
          </ul>
        </nav>

        <nav aria-label="Mon espace">
          <h2>Mon espace</h2>
          <ul>
            {user ? (
              <li><Link to="/mon-compte">Mes réservations et visites</Link></li>
            ) : (
              <>
                <li><Link to="/connexion">Connexion</Link></li>
                <li><Link to="/inscription">Créer un compte</Link></li>
              </>
            )}
            {user?.role === "ADMIN" && <li><Link to="/admin/tableau-de-bord">Espace agence</Link></li>}
          </ul>
        </nav>
      </div>
      <div className="container pied-bas">
        <p>© {new Date().getFullYear()} {NOM_AGENCE}. Tous droits réservés.</p>
      </div>
      </div>
    </footer>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { IconeFermer, IconeMenu } from "./Icones";
import { useAuth } from "../context/AuthContext";

const LIENS = [
  { label: "Accueil", to: "/", fin: true },
  { label: "Louer", to: "/biens?type_operation=LOCATION", operation: "LOCATION" },
  { label: "Acheter", to: "/biens?type_operation=VENTE", operation: "VENTE" },
  { label: "Tous les biens", to: "/biens", operation: "" },
];

const ONGLETS_ADMIN = [
  { label: "Tableau de bord", to: "/admin/tableau-de-bord" },
  { label: "Locations", to: "/admin/locations" },
  { label: "Ventes", to: "/admin/ventes" },
  { label: "Réservations", to: "/admin/reservations" },
  { label: "Visites", to: "/admin/reunions" },
];

const initiales = (user) => `${user.prenom?.[0] ?? ""}${user.nom?.[0] ?? ""}`.toUpperCase();

export default function Navbar() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, deconnexion } = useAuth();
  const [menuMobile, setMenuMobile] = useState(false);
  const [menuCompte, setMenuCompte] = useState(false);
  const zoneCompte = useRef(null);
  const operation = new URLSearchParams(search).get("type_operation") ?? "";
  const pageAuth = pathname === "/connexion" || pathname === "/inscription";
  const pageAdmin = pathname.startsWith("/admin");

  // Ferme le menu du compte au clic à l'extérieur ou avec Échap
  useEffect(() => {
    if (!menuCompte) return undefined;
    const fermerSiExterieur = (e) => { if (!zoneCompte.current?.contains(e.target)) setMenuCompte(false); };
    const fermerAvecEchap = (e) => { if (e.key === "Escape") setMenuCompte(false); };
    document.addEventListener("mousedown", fermerSiExterieur);
    document.addEventListener("keydown", fermerAvecEchap);
    return () => {
      document.removeEventListener("mousedown", fermerSiExterieur);
      document.removeEventListener("keydown", fermerAvecEchap);
    };
  }, [menuCompte]);

  if (pageAuth) return null; // pas d'en-tête sur connexion / inscription

  const lienActif = (lien) => (lien.fin ? pathname === "/" : pathname === "/biens" && operation === lien.operation);
  const fermer = () => { setMenuMobile(false); setMenuCompte(false); };
  const sortir = async () => {
    fermer();
    await deconnexion();
    navigate("/");
  };

  return (
    <header className="entete">
      <div className="container navbar-ligne">
        <Logo />

        <nav className={`navbar-liens${menuMobile ? " ouvert" : ""}`} aria-label="Navigation principale">
          {LIENS.map((lien) => (
            <Link key={lien.label} to={lien.to} onClick={fermer} className={`navbar-lien${lienActif(lien) ? " actif" : ""}`} aria-current={lienActif(lien) ? "page" : undefined}>
              {lien.label}
            </Link>
          ))}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <div className="compte" ref={zoneCompte}>
              <button type="button" className="compte-bouton" aria-haspopup="menu" aria-expanded={menuCompte} onClick={() => setMenuCompte(!menuCompte)}>
                <span className="avatar" aria-hidden="true">{initiales(user)}</span>
                <span className="compte-nom">{user.prenom}</span>
              </button>
              {menuCompte && (
                <div className="menu-deroulant" role="menu">
                  <p className="menu-info">{user.prenom} {user.nom}<br /><small>{user.email}</small></p>
                  <Link to="/mon-compte" role="menuitem" onClick={fermer}>Mes réservations et visites</Link>
                  {user.role === "ADMIN" && <Link to="/admin/tableau-de-bord" role="menuitem" onClick={fermer}>Espace agence</Link>}
                  <hr />
                  <button type="button" role="menuitem" onClick={sortir}>Se déconnecter</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/connexion" className="bouton-texte navbar-connexion">Connexion</Link>
              <Link to="/inscription" className="bouton-safran navbar-inscription">Créer un compte</Link>
            </>
          )}
          <button type="button" className="bouton-menu-mobile" aria-label={menuMobile ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuMobile} onClick={() => setMenuMobile(!menuMobile)}>
            {menuMobile ? <IconeFermer /> : <IconeMenu />}
          </button>
        </div>
      </div>

      {pageAdmin && user?.role === "ADMIN" && (
        <nav className="onglets-admin" aria-label="Espace agence">
          <div className="container onglets-admin-ligne">
            {ONGLETS_ADMIN.map((o) => (
              <NavLink key={o.to} to={o.to} className={({ isActive }) => `onglet-admin${isActive ? " actif" : ""}`}>{o.label}</NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

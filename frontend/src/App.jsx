import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RouteAdmin from "./components/RouteAdmin";
import AccueilPage from "./pages/AccueilPage";
import BiensPage from "./pages/BiensPage";
import BienDetailPage from "./pages/BienDetailPage";
import MonComptePage from "./pages/MonComptePage";
import ConnexionPage from "./pages/ConnexionPage";
import InscriptionPage from "./pages/InscriptionPage";
import AdminTableauBordPage from "./pages/admin/AdminTableauBordPage";
import AdminLocationsPage from "./pages/admin/AdminLocationsPage";
import AdminLocationFormPage from "./pages/admin/AdminLocationFormPage";
import AdminVentesPage from "./pages/admin/AdminVentesPage";
import AdminVenteFormPage from "./pages/admin/AdminVenteFormPage";
import AdminReservationsPage from "./pages/admin/AdminReservationsPage";
import AdminReunionsPage from "./pages/admin/AdminReunionsPage";

import { NOM_AGENCE, SLOGAN } from "./config";

const MODE_DEMO = import.meta.env.VITE_MOCK === "true";

// Remet la page en haut à chaque changement de page (sauf simple changement de filtres)
function RetourEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Titre de l'onglet du navigateur
function TitrePage() {
  useEffect(() => { document.title = `${NOM_AGENCE} | ${SLOGAN}`; }, []);
  return null;
}

function PageIntrouvable() {
  return (
    <main className="container page-vide">
      <h1>Cette page n’existe pas</h1>
      <p>Le lien est peut-être incorrect, ou la page a été déplacée.</p>
      <Link to="/" className="bouton-plein bouton-auto">Retour à l’accueil</Link>
    </main>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <TitrePage />
      <RetourEnHaut />
      <Navbar />
      <div className="page" key={pathname}>
        <Routes>
          <Route path="/" element={<AccueilPage />} />
          <Route path="/biens" element={<BiensPage />} />
          <Route path="/biens/:id" element={<BienDetailPage />} />
          <Route path="/mon-compte" element={<MonComptePage />} />
          <Route path="/connexion" element={<ConnexionPage />} />
          <Route path="/inscription" element={<InscriptionPage />} />

          <Route element={<RouteAdmin />}>
            <Route path="/admin" element={<Navigate to="/admin/tableau-de-bord" replace />} />
            <Route path="/admin/tableau-de-bord" element={<AdminTableauBordPage />} />
            <Route path="/admin/locations" element={<AdminLocationsPage />} />
            <Route path="/admin/locations/nouveau" element={<AdminLocationFormPage key="nouveau" />} />
            <Route path="/admin/locations/:id/modifier" element={<AdminLocationFormPage key="edition" />} />
            <Route path="/admin/ventes" element={<AdminVentesPage />} />
            <Route path="/admin/ventes/nouveau" element={<AdminVenteFormPage key="nouveau" />} />
            <Route path="/admin/ventes/:id/modifier" element={<AdminVenteFormPage key="edition" />} />
            <Route path="/admin/reservations" element={<AdminReservationsPage />} />
            <Route path="/admin/reunions" element={<AdminReunionsPage />} />
          </Route>

          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </div>
      <Footer />
      {MODE_DEMO && (
        <div className="bandeau-demo" role="status">
          Mode démo : données fictives.
          <small> Admin : admin@agence.ma / Admin12345! · Client : demo@agence.ma / Demo12345!</small>
        </div>
      )}
    </>
  );
}

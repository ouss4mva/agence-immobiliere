import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import RouteAdmin from "./components/RouteAdmin";
import AccueilPage from "./pages/AccueilPage";
import BiensPage from "./pages/BiensPage";
import BienDetailPage from "./pages/BienDetailPage";
import MonComptePage from "./pages/MonComptePage";
import ConnexionPage from "./pages/ConnexionPage";
import InscriptionPage from "./pages/InscriptionPage";
import AdminLocationsPage from "./pages/admin/AdminLocationsPage";
import AdminLocationFormPage from "./pages/admin/AdminLocationFormPage";
import AdminVentesPage from "./pages/admin/AdminVentesPage";
import AdminVenteFormPage from "./pages/admin/AdminVenteFormPage";
import AdminReservationsPage from "./pages/admin/AdminReservationsPage";
import AdminReunionsPage from "./pages/admin/AdminReunionsPage";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<AccueilPage />} />
        <Route path="/biens" element={<BiensPage />} />
        <Route path="/biens/:id" element={<BienDetailPage />} />
        <Route path="/mon-compte" element={<MonComptePage />} />
        <Route path="/connexion" element={<ConnexionPage />} />
        <Route path="/inscription" element={<InscriptionPage />} />

        <Route element={<RouteAdmin />}>
          <Route path="/admin" element={<Navigate to="/admin/locations" replace />} />
          <Route path="/admin/locations" element={<AdminLocationsPage />} />
          <Route path="/admin/locations/nouveau" element={<AdminLocationFormPage key="nouveau" />} />
          <Route path="/admin/locations/:id/modifier" element={<AdminLocationFormPage key="edition" />} />
          <Route path="/admin/ventes" element={<AdminVentesPage />} />
          <Route path="/admin/ventes/nouveau" element={<AdminVenteFormPage key="nouveau" />} />
          <Route path="/admin/ventes/:id/modifier" element={<AdminVenteFormPage key="edition" />} />
          <Route path="/admin/reservations" element={<AdminReservationsPage />} />
          <Route path="/admin/reunions" element={<AdminReunionsPage />} />
        </Route>

        <Route path="*" element={<main className="container"><p className="message-vide">Page à venir.</p></main>} />
      </Routes>
    </>
  );
}

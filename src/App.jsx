import { Routes, Route, Navigate } from "react-router-dom";
import Cotizador from "./Cotizador";
import MisCotizaciones from "./components/MisCotizaciones";
import AppLayout from "./layout/AppLayout";
import AdminCatalogo from "./pages/AdminCatalogo";
import Cotizaciones from "./pages/Cotizaciones";
import CotizacionDetalle from "./pages/CotizacionDetalle";
import CotizadorLite from "./pages/CotizadorLite";
import DashboardVentas from "./pages/DashboardVentas";
import Handshakes from "./pages/Handshakes";
import SolicitudesCancelacion from "./pages/SolicitudesCancelacion";
import LegacyContactos from "./pages/legacy/LegacyContactos";
import LegacyClientes from "./pages/legacy/LegacyClientes";
import LegacyVentas from "./pages/legacy/LegacyVentas";
import LegacyCompartidos from "./pages/legacy/LegacyCompartidos";
import { canAccessLegacyUpnify } from "./layout/navConfig";
import { useAuth } from "./auth/AuthProvider";

// Requiere sesión iniciada para entrar a Legacy Upnify, aunque escriban la URL directo.
function RequireLegacyAccess({ children }) {
  const { user, isAdmin } = useAuth();
  if (!canAccessLegacyUpnify(user, isAdmin)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Cotizador />} />
        <Route path="/cotizacion-lite" element={<CotizadorLite />} />
        <Route path="/mis-cotizaciones/:folios" element={<MisCotizaciones />} />
        <Route path="/cotizaciones" element={<Cotizaciones />} />
        <Route path="/cotizaciones/:folio" element={<CotizacionDetalle />} />
        <Route path="/handshakes" element={<Handshakes />} />
        <Route path="/solicitudes-cancelacion" element={<SolicitudesCancelacion />} />
        <Route path="/dashboard-ventas" element={<DashboardVentas />} />

        {/* Legacy Upnify — consulta histórica de solo lectura (piloto restringido) */}
        <Route path="/legacy/contactos" element={<RequireLegacyAccess><LegacyContactos /></RequireLegacyAccess>} />
        <Route path="/legacy/clientes" element={<RequireLegacyAccess><LegacyClientes /></RequireLegacyAccess>} />
        <Route path="/legacy/ventas" element={<RequireLegacyAccess><LegacyVentas /></RequireLegacyAccess>} />
        <Route path="/legacy/compartidos" element={<RequireLegacyAccess><LegacyCompartidos /></RequireLegacyAccess>} />

        {/* Admin routes — access controlled inside AdminCatalogo */}
        <Route path="/admin" element={<AdminCatalogo />} />
        <Route path="/admin/catalogo" element={<AdminCatalogo />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
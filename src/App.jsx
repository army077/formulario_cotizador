import { Routes, Route, Navigate } from "react-router-dom";
import Cotizador from "./Cotizador";
import MisCotizaciones from "./components/MisCotizaciones";
import AppLayout from "./layout/AppLayout";
import AdminCatalogo from "./pages/AdminCatalogo";
import Cotizaciones from "./pages/Cotizaciones";
import CotizacionDetalle from "./pages/CotizacionDetalle";
import CotizadorLite from "./pages/CotizadorLite";
import Handshakes from "./pages/Handshakes";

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

        {/* Admin routes — access controlled inside AdminCatalogo */}
        <Route path="/admin" element={<AdminCatalogo />} />
        <Route path="/admin/catalogo" element={<AdminCatalogo />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
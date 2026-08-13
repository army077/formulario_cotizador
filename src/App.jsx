import { Routes, Route, Navigate } from "react-router-dom";
import Cotizador from "./Cotizador";
import MisCotizaciones from "./components/MisCotizaciones";
import AppLayout from "./layout/AppLayout";
import AdminCatalogo from "./pages/AdminCatalogo";
import Cotizaciones from "./pages/Cotizaciones";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Cotizador />} />
      <Route path="/mis-cotizaciones/:folios" element={<MisCotizaciones />} />
      <Route path="/cotizaciones" element={<Cotizaciones />} />

      {/* Admin routes — access controlled inside AdminCatalogo */}
      <Route path="/admin" element={<AppLayout><AdminCatalogo /></AppLayout>} />
      <Route path="/admin/catalogo" element={<AppLayout><AdminCatalogo /></AppLayout>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
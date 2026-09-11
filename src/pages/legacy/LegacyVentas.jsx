import LegacyListPage from "../../components/legacy/LegacyListPage";
import { fetchLegacyVentas } from "../../lib/legacyUpnifyApi";

const fmtFecha = (v) => (v ? new Date(v).toLocaleDateString("es-MX") : "—");
const fmtMonto = (v) =>
  v == null ? "—" : Number(v).toLocaleString("es-MX", { style: "currency", currency: "MXN" });

const columns = [
  { key: "concepto", label: "Oportunidad" },
  { key: "empresa", label: "Empresa" },
  { key: "contacto", label: "Contacto" },
  { key: "tipo_venta", label: "Línea" },
  { key: "monto", label: "Valor", render: (i) => fmtMonto(i.monto) },
  { key: "fecha_cierre", label: "Cierre", render: (i) => fmtFecha(i.fecha_cierre) },
  { key: "asignado_a", label: "Vendedor" },
];

export default function LegacyVentas() {
  return (
    <LegacyListPage
      title="Legacy Upnify · Ventas"
      subtitle="Ventas ganadas históricas de Upnify (solo lectura)."
      columns={columns}
      fetchList={fetchLegacyVentas}
      rowKey="tk_venta"
      emptyMessage="No hay ventas legacy para mostrar."
    />
  );
}

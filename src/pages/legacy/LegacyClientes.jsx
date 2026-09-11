import LegacyListPage from "../../components/legacy/LegacyListPage";
import { fetchLegacyClientes, fetchLegacyClienteSeguimientos } from "../../lib/legacyUpnifyApi";

const fmtFecha = (v) => (v ? new Date(v).toLocaleDateString("es-MX") : "—");
const fmtUbicacion = (i) => [i.ciudad, i.estado_region, i.pais].filter(Boolean).join(", ") || "—";

const columns = [
  { key: "nombre_y_apellido", label: "Nombre" },
  { key: "cuenta", label: "Empresa" },
  { key: "correo", label: "Correo" },
  { key: "telefono", label: "Tel. fijo" },
  { key: "tel_movil", label: "Móvil" },
  { key: "direccion", label: "Domicilio" },
  { key: "ubicacion", label: "Ciudad/Estado/País", render: fmtUbicacion },
  { key: "asignado_a", label: "Vendedor" },
  { key: "fase", label: "Fase" },
  { key: "fecha_creacion", label: "Creado", render: (i) => fmtFecha(i.fecha_creacion) },
];

export default function LegacyClientes() {
  return (
    <LegacyListPage
      title="Legacy Upnify · Clientes"
      subtitle="Clientes históricos de Upnify (solo lectura)."
      columns={columns}
      fetchList={fetchLegacyClientes}
      fetchSeguimientos={fetchLegacyClienteSeguimientos}
      emptyMessage="No hay clientes legacy para mostrar."
    />
  );
}

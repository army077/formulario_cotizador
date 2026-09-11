import LegacyListPage from "../../components/legacy/LegacyListPage";
import { fetchLegacyCompartidos } from "../../lib/legacyUpnifyApi";

const columns = [
  { key: "cliente", label: "Cliente" },
  { key: "empresa", label: "Empresa" },
  { key: "correo", label: "Correo" },
  { key: "tel_movil", label: "Móvil" },
  { key: "asignado_a", label: "Propietario" },
  { key: "compartido_por", label: "Compartido por" },
];

export default function LegacyCompartidos() {
  return (
    <LegacyListPage
      title="Legacy Upnify · Compartidos conmigo"
      subtitle="Clientes de Upnify que otros vendedores compartieron contigo (solo lectura)."
      columns={columns}
      fetchList={fetchLegacyCompartidos}
      rowKey="tk_prospecto"
      emptyMessage="No tienes clientes legacy compartidos."
    />
  );
}

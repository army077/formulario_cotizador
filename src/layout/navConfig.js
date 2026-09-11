// Orden del submenú "Mis cotizaciones": por estatus, con Boletines enviados al final.
export const COTIZACION_STATUS_ITEMS = [
  { key: "",             label: "Todas" },
  { key: "Nueva",        label: "Nuevas" },
  { key: "Emitida",      label: "Emitidas" },
  { key: "FirmaPedido",  label: "Firma pedido" },
  { key: "Cancelada",    label: "Canceladas" },
  { key: "BoletinEnviado", label: "Boletines enviados" },
];

// Submenú "Legacy Upnify": consulta histórica de solo lectura (Upnify ya está dado de baja).
export const LEGACY_UPNIFY_ITEMS = [
  { key: "contactos",   label: "Contactos",           path: "/legacy/contactos" },
  { key: "clientes",    label: "Clientes",            path: "/legacy/clientes" },
  { key: "ventas",      label: "Ventas",              path: "/legacy/ventas" },
  { key: "compartidos", label: "Compartidos conmigo", path: "/legacy/compartidos" },
];

// Piloto ya validado: liberado a todos los vendedores autenticados.
export function canAccessLegacyUpnify(user, isAdmin) {
  if (isAdmin) return true;
  return !!user?.email;
}

/* ─── Helpers compartidos para mostrar cotizaciones ────────────── */
export const STATUS_MAP = {
  Nueva:          { label: "Nueva",           cls: "bg-blue-100 text-blue-700" },
  Emitida:        { label: "Emitida",         cls: "bg-amber-100 text-amber-700" },
  FirmaPedido:    { label: "Firma pedido",    cls: "bg-green-100 text-green-700" },
  Cancelada:      { label: "Cancelada",       cls: "bg-red-100 text-red-600" },
  BoletinEnviado: { label: "Boletín enviado", cls: "bg-purple-100 text-purple-700" },
};

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? { label: status ?? "—", cls: "bg-gray-100 text-gray-500" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("es-MX", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function fmtMXN(n) {
  if (n == null || n === "") return "—";
  return new Intl.NumberFormat("es-MX", {
    style: "currency", currency: "MXN", minimumFractionDigits: 0,
  }).format(n);
}

/* ─── Cancelación de boletín ─────────────────────────────────────── */
export const MOTIVOS_CANCELACION_BOLETIN = [
  "Cliente canceló la compra",
  "Error de captura",
  "Cambio de especificación del equipo",
  "Negociación de precio no concluyó",
  "Boletín duplicado",
  "Otro",
];

export const SOLICITUD_CANCELACION_STATUS_MAP = {
  Pendiente: { label: "Esperando autorización", cls: "bg-amber-100 text-amber-700" },
  Aprobada:  { label: "Autorizada",             cls: "bg-green-100 text-green-700" },
  Rechazada: { label: "Rechazada",              cls: "bg-red-100 text-red-600" },
  Ejecutada: { label: "Boletín cancelado",      cls: "bg-gray-200 text-gray-600" },
};

export function SolicitudCancelacionBadge({ status }) {
  const s = SOLICITUD_CANCELACION_STATUS_MAP[status] ?? { label: status, cls: "bg-gray-100 text-gray-500" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black ${s.cls}`}>
      {s.label}
    </span>
  );
}

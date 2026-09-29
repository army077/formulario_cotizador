import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import {
  apiGetSolicitudesCancelacionTodas,
  apiGetMisSolicitudesCancelacion,
  apiResolverSolicitudCancelacion,
} from "../lib/api";
import { fmtDate, SolicitudCancelacionBadge } from "../lib/cotizacionFormat";

// Orden de la bandeja: lo que necesita acción primero, lo resuelto al final.
const STATUS_ORDER = { Pendiente: 0, Aprobada: 1, Rechazada: 2, Ejecutada: 3 };

const FILTROS = [
  { value: "Pendiente", label: "Pendientes" },
  { value: "Aprobada", label: "Aprobadas" },
  { value: "Rechazada", label: "Rechazadas" },
  { value: "Ejecutada", label: "Ejecutadas" },
  { value: null, label: "Todas" },
];

/* ─── Modal: detalle de una solicitud + resolución (solo coordinador) ────── */
function SolicitudModal({ solicitud, isAdmin, onClose, onResuelta }) {
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const resolver = async (decision) => {
    if (decision === "Rechazada" && !comentario.trim()) {
      setError("Indica el motivo del rechazo");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await apiResolverSolicitudCancelacion(solicitud.id, {
        status: decision,
        resuelto_comentario: comentario.trim() || null,
      });
      onResuelta(updated);
      onClose();
    } catch {
      setError("No se pudo resolver la solicitud");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-gray-900">Folio {solicitud.folio}</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-900 text-xl leading-none">×</button>
        </div>

        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-4 space-y-1">
          <p className="text-xs text-gray-500">
            Vendedor: <span className="font-bold text-gray-800">{solicitud.usuario_email}</span>
          </p>
          <p className="text-xs text-gray-500">
            Solicitada el <span className="font-bold text-gray-800">{fmtDate(solicitud.created_at)}</span>
          </p>
        </div>

        <div className="mb-4">
          <p className="text-xs font-bold text-gray-700 mb-1">Motivo</p>
          <p className="text-sm text-gray-800">{solicitud.motivo}</p>
          {solicitud.comentario && (
            <p className="text-sm text-gray-600 mt-1 bg-gray-50 rounded-xl px-3 py-2">{solicitud.comentario}</p>
          )}
        </div>

        <div className="mb-4">
          <SolicitudCancelacionBadge status={solicitud.status} />
        </div>

        {solicitud.status !== "Pendiente" && solicitud.resuelto_comentario && (
          <p className="text-sm text-gray-600 mb-4">{solicitud.resuelto_comentario}</p>
        )}

        {isAdmin && solicitud.status === "Pendiente" && (
          <div className="space-y-3">
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ED1C24]/30"
              placeholder="Comentario (obligatorio si rechazas)"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => resolver("Rechazada")}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-black hover:bg-red-50 transition-colors disabled:opacity-60"
              >
                Rechazar
              </button>
              <button
                type="button"
                onClick={() => resolver("Aprobada")}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-black hover:bg-[#d4171e] transition-colors disabled:opacity-60"
              >
                {saving ? "Guardando…" : "Aprobar"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Bandeja de solicitudes de cancelación de boletín ───────────────────── */
export default function SolicitudesCancelacion() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [statusFiltro, setStatusFiltro] = useState("Pendiente");
  const [vendedoresFiltro, setVendedoresFiltro] = useState([]);
  const [vendedorMenuOpen, setVendedorMenuOpen] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    const fetcher = isAdmin
      ? apiGetSolicitudesCancelacionTodas()
      : apiGetMisSolicitudesCancelacion(user.email);
    fetcher
      .then(setItems)
      .catch(() => setError("No se pudieron cargar las solicitudes de cancelación"))
      .finally(() => setLoading(false));
  }, [user?.email, isAdmin]);

  useEffect(() => {
    setVendedoresFiltro([]);
  }, [statusFiltro]);

  const vendedoresDisponibles = useMemo(() => {
    if (!isAdmin) return [];
    const correos = new Set(items.map((s) => s.usuario_email).filter(Boolean));
    return [...correos].sort((a, b) => a.localeCompare(b));
  }, [isAdmin, items]);

  const toggleVendedorFiltro = (correo) => {
    setVendedoresFiltro((prev) =>
      prev.includes(correo) ? prev.filter((v) => v !== correo) : [...prev, correo]
    );
  };

  const ordenadas = useMemo(() => {
    let filtradas = items;
    if (statusFiltro) filtradas = filtradas.filter((s) => s.status === statusFiltro);
    if (isAdmin && vendedoresFiltro.length > 0) {
      filtradas = filtradas.filter((s) => vendedoresFiltro.includes(s.usuario_email));
    }
    return [...filtradas].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));
  }, [items, statusFiltro, isAdmin, vendedoresFiltro]);

  const pendientes = useMemo(() => items.filter((s) => s.status === "Pendiente").length, [items]);

  const handleResuelta = (updated) => {
    setItems((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)));
    setSelected((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
  };

  if (authLoading) return <div className="p-10 text-sm text-gray-400">Cargando sesión…</div>;
  if (!user) return <Login />;

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-3xl mx-auto w-full px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-gray-900">Solicitudes de cancelación</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {isAdmin ? "Todos los vendedores" : "Tus solicitudes"} · {pendientes} por autorizar
          </p>
        </div>

        <div className="flex gap-2 mb-4 items-center flex-wrap">
          {FILTROS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setStatusFiltro(f.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-colors ${
                statusFiltro === f.value
                  ? "bg-[#ED1C24] text-white"
                  : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {f.label}
            </button>
          ))}

          {isAdmin && vendedoresDisponibles.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setVendedorMenuOpen((v) => !v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-colors border ${
                  vendedoresFiltro.length > 0
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                Vendedores{vendedoresFiltro.length > 0 ? ` (${vendedoresFiltro.length})` : ""}
              </button>

              {vendedorMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setVendedorMenuOpen(false)} />
                  <div className="absolute z-20 mt-2 w-64 max-h-72 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg p-2">
                    {vendedoresFiltro.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setVendedoresFiltro([])}
                        className="w-full text-left px-2 py-1.5 text-xs font-bold text-[#ED1C24] hover:bg-red-50 rounded-lg mb-1"
                      >
                        Limpiar selección
                      </button>
                    )}
                    {vendedoresDisponibles.map((correo) => (
                      <label
                        key={correo}
                        className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={vendedoresFiltro.includes(correo)}
                          onChange={() => toggleVendedorFiltro(correo)}
                          className="accent-[#ED1C24]"
                        />
                        {correo}
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">{error}</div>
        )}

        {loading && (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {!loading && ordenadas.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm">No hay solicitudes en este filtro.</p>
          </div>
        )}

        <div className="space-y-3">
          {ordenadas.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s)}
              className="w-full text-left bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-black text-gray-400">Folio {s.folio}</span>
                  <SolicitudCancelacionBadge status={s.status} />
                </div>
                <p className="font-black text-gray-900 truncate">{s.motivo}</p>
                <p className="text-xs text-gray-500 truncate">
                  {isAdmin ? `${s.usuario_email} · ` : ""}
                  {fmtDate(s.created_at)}
                </p>
              </div>
              <span className="text-[#ED1C24] font-bold text-xs shrink-0">Ver →</span>
            </button>
          ))}
        </div>
      </main>

      {selected && (
        <SolicitudModal
          solicitud={selected}
          isAdmin={isAdmin}
          onClose={() => setSelected(null)}
          onResuelta={handleResuelta}
        />
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import {
  apiGetHandshakes,
  apiMarcarHandshakeContactado,
} from "../lib/api";
import { fmtDate } from "../lib/cotizacionFormat";

const STATUS_CLS = {
  Pendiente: "bg-amber-100 text-amber-700",
  Contactado: "bg-blue-100 text-blue-700",
  Completado: "bg-green-100 text-green-700",
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black ${STATUS_CLS[status] ?? "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
}

/* ─── Modal: llamar al técnico (contexto) y luego al cliente ─────── */
function EncuestaModal({ handshake, onClose, onSaved }) {
  const [error, setError] = useState(null);

  const marcarContactado = async () => {
    try {
      const updated = await apiMarcarHandshakeContactado(handshake.id);
      onSaved(updated);
    } catch {
      setError("No se pudo marcar como contactado");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ticket {handshake.ticket ?? "—"}</p>
            <h2 className="text-lg font-black text-gray-900">{handshake.cliente_nombre || "Cliente"}</h2>
            <p className="text-xs text-gray-500">{handshake.empresa}</p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-900 text-xl leading-none">×</button>
        </div>

        <div className="bg-gray-50 rounded-xl px-4 py-3 mb-4 space-y-1">
          <p className="text-xs text-gray-500">
            Técnico: <span className="font-bold text-gray-800">{handshake.tecnico_nombre || "—"}</span>
            {handshake.tecnico_telefono && (
              <> · <a href={`tel:${handshake.tecnico_telefono}`} className="font-bold text-[#ED1C24]">{handshake.tecnico_telefono}</a></>
            )}
          </p>
          {handshake.cliente_telefono && (
            <p className="text-xs text-gray-500">
              Cliente: <a href={`tel:${handshake.cliente_telefono}`} className="font-bold text-[#ED1C24]">{handshake.cliente_telefono}</a>
            </p>
          )}
          {handshake.url_ultimo_pdf && (
            <a href={handshake.url_ultimo_pdf} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#ED1C24] hover:underline">
              Ver orden de servicio ↗
            </a>
          )}
        </div>

        <p className="text-xs text-gray-500 mb-4">
          1. Llama al técnico para entender el contexto del servicio. 2. Llama al cliente para la encuesta de satisfacción (por definir).
        </p>

        {error && <p className="text-xs text-red-600 mb-3">{error}</p>}

        {handshake.status === "Pendiente" ? (
          <button
            type="button"
            onClick={marcarContactado}
            className="w-full py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-black hover:bg-[#d4171e] transition-colors"
          >
            Ya contacté al cliente
          </button>
        ) : (
          <p className="text-xs text-center text-gray-400">Ya marcado como {handshake.status}.</p>
        )}
      </div>
    </div>
  );
}

/* ─── Bandeja de entrada de handshakes ───────────────────────────── */
export default function Handshakes() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    apiGetHandshakes(user.email)
      .then(setItems)
      .catch(() => setError("No se pudieron cargar los handshakes"))
      .finally(() => setLoading(false));
  }, [user?.email]);

  const pendientes = useMemo(
    () => items.filter((h) => h.status !== "Completado").length,
    [items]
  );

  const handleSaved = (updated) => {
    setItems((prev) => prev.map((h) => (h.id === updated.id ? { ...h, ...updated } : h)));
    setSelected((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
  };

  if (authLoading) return <div className="p-10 text-sm text-gray-400">Cargando sesión…</div>;
  if (!user) return <Login />;

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-3xl mx-auto w-full px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-gray-900">Handshakes</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {pendientes} por atender · encuesta de satisfacción al cliente
          </p>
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

        {!loading && items.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm">No tienes handshakes pendientes.</p>
          </div>
        )}

        <div className="space-y-3">
          {items.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelected(h)}
              className="w-full text-left bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-black text-gray-400">Ticket {h.ticket ?? "—"}</span>
                  <StatusBadge status={h.status} />
                </div>
                <p className="font-black text-gray-900 truncate">{h.cliente_nombre || "Cliente"}</p>
                <p className="text-xs text-gray-500 truncate">
                  Técnico: {h.tecnico_nombre || "—"} · {fmtDate(h.fecha_trigger)}
                </p>
              </div>
              <span className="text-[#ED1C24] font-bold text-xs shrink-0">Ver →</span>
            </button>
          ))}
        </div>
      </main>

      {selected && (
        <EncuestaModal handshake={selected} onClose={() => setSelected(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}

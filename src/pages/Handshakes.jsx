import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import {
  apiGetHandshakes,
  apiGetHandshakesTodos,
  apiMarcarHandshakeContactado,
  apiGuardarEncuestaHandshake,
  apiGetHandshakeEncuesta,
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

const RATINGS = Array.from({ length: 10 }, (_, i) => i + 1);

function RatingSelector({ label, value, onChange }) {
  return (
    <div>
      <p className="text-xs font-bold text-gray-700 mb-2">{label}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {RATINGS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-8 rounded-lg text-xs font-black transition-colors ${
              value === n
                ? "bg-[#ED1C24] text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Encuesta de satisfacción del cliente ───────────────────────── */
function EncuestaForm({ handshake, onClose, onSaved }) {
  const [calificacionCompra, setCalificacionCompra] = useState(null);
  const [calificacionEquipo, setCalificacionEquipo] = useState(null);
  const [comentarios, setComentarios] = useState("");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const guardar = async () => {
    if (!calificacionCompra || !calificacionEquipo) {
      setError("Captura ambas calificaciones antes de guardar");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await apiGuardarEncuestaHandshake(handshake.id, {
        calificacion_compra: calificacionCompra,
        calificacion_equipo: calificacionEquipo,
        comentarios: comentarios.trim() || null,
      });
      onSaved(updated);
      onClose();
    } catch {
      setError("No se pudo guardar la encuesta");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <RatingSelector
        label="Del 1 al 10 ¿qué te pareció la experiencia de compra con Asia Robótica?"
        value={calificacionCompra}
        onChange={setCalificacionCompra}
      />
      <RatingSelector
        label="Del 1 al 10 ¿Qué te pareció el equipo adquirido?"
        value={calificacionEquipo}
        onChange={setCalificacionEquipo}
      />
      <div>
        <p className="text-xs font-bold text-gray-700 mb-2">
          ¿Qué podríamos hacer para mejorar tu experiencia de compra y/o el equipo?
        </p>
        <textarea
          value={comentarios}
          onChange={(e) => setComentarios(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ED1C24]/30"
          placeholder="Comentarios del cliente (opcional)"
        />
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <button
        type="button"
        onClick={guardar}
        disabled={saving}
        className="w-full py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-black hover:bg-[#d4171e] transition-colors disabled:opacity-60"
      >
        {saving ? "Guardando…" : "Guardar encuesta"}
      </button>
    </div>
  );
}

/* ─── Vista de solo lectura de una encuesta ya contestada ────────── */
function EncuestaRespondida({ handshake }) {
  const [encuesta, setEncuesta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    apiGetHandshakeEncuesta(handshake.id)
      .then((data) => {
        if (alive) setEncuesta(data);
      })
      .catch(() => {
        if (alive) setError("No se pudo cargar la encuesta");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [handshake.id]);

  if (loading) return <p className="text-xs text-gray-400 text-center">Cargando encuesta…</p>;
  if (error) return <p className="text-xs text-red-600 text-center">{error}</p>;
  if (!encuesta) return <p className="text-xs text-center text-gray-400">Aún no hay encuesta registrada.</p>;

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        Respondida el <span className="font-bold text-gray-800">{fmtDate(handshake.fecha_completado)}</span>
      </p>
      <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-gray-700">Experiencia de compra</p>
          <span className="text-sm font-black text-[#ED1C24]">{encuesta.calificacion_compra}/10</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-gray-700">Equipo adquirido</p>
          <span className="text-sm font-black text-[#ED1C24]">{encuesta.calificacion_equipo}/10</span>
        </div>
      </div>
      {encuesta.comentarios && (
        <div>
          <p className="text-xs font-bold text-gray-700 mb-1">Comentarios</p>
          <p className="text-sm text-gray-600 bg-gray-50 rounded-xl px-4 py-3">{encuesta.comentarios}</p>
        </div>
      )}
    </div>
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
            {handshake.vendedor_nombre && (
              <p className="text-xs text-gray-400 mt-0.5">Vendedor: {handshake.vendedor_nombre}</p>
            )}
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
          <p className="text-xs text-gray-500">
            Cliente: <span className="font-bold text-gray-800">{handshake.cliente_nombre || "—"}</span>
            {handshake.cliente_telefono && (
              <> · <a href={`tel:${handshake.cliente_telefono}`} className="font-bold text-[#ED1C24]">{handshake.cliente_telefono}</a></>
            )}
          </p>
          {handshake.url_ultimo_pdf && (
            <a href={handshake.url_ultimo_pdf} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#ED1C24] hover:underline">
              Ver orden de servicio ↗
            </a>
          )}
        </div>

        {handshake.status !== "Completado" && (
          <>
            <p className="text-xs text-gray-500 mb-4">
              1. Llama al técnico para entender el contexto del servicio.
            </p>
            <p className="text-xs text-gray-500">
              2. Llama al cliente y captura la encuesta de satisfacción.
            </p>
            <p className="text-xs text-gray-500">
              .
            </p>
          </>
        )}

        {error && <p className="text-xs text-red-600 mb-3">{error}</p>}

        {handshake.status === "Pendiente" && (
          <button
            type="button"
            onClick={marcarContactado}
            className="w-full py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-black hover:bg-[#d4171e] transition-colors"
          >
            Ya contacté al cliente
          </button>
        )}

        {handshake.status === "Contactado" && (
          <EncuestaForm handshake={handshake} onClose={onClose} onSaved={onSaved} />
        )}

        {handshake.status === "Completado" && <EncuestaRespondida handshake={handshake} />}
      </div>
    </div>
  );
}

/* ─── Bandeja de entrada de handshakes ───────────────────────────── */
const FILTROS = [
  { value: "pendiente", label: "Pendientes" },
  { value: "completado", label: "Completados" },
  { value: null, label: "Todos" },
];

export default function Handshakes() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [statusFiltro, setStatusFiltro] = useState("pendiente");
  const [vendedoresFiltro, setVendedoresFiltro] = useState([]);
  const [vendedorMenuOpen, setVendedorMenuOpen] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    const fetcher = isAdmin ? apiGetHandshakesTodos(statusFiltro) : apiGetHandshakes(user.email, statusFiltro);
    fetcher
      .then(setItems)
      .catch(() => setError("No se pudieron cargar los handshakes"))
      .finally(() => setLoading(false));
  }, [user?.email, isAdmin, statusFiltro]);

  useEffect(() => {
    setVendedoresFiltro([]);
  }, [statusFiltro]);

  const pendientes = useMemo(
    () => items.filter((h) => h.status !== "Completado").length,
    [items]
  );

  const vendedoresDisponibles = useMemo(() => {
    if (!isAdmin) return [];
    const nombres = new Set(items.map((h) => h.vendedor_nombre).filter(Boolean));
    return [...nombres].sort((a, b) => a.localeCompare(b));
  }, [isAdmin, items]);

  const itemsVisibles = useMemo(() => {
    if (!isAdmin || vendedoresFiltro.length === 0) return items;
    return items.filter((h) => vendedoresFiltro.includes(h.vendedor_nombre));
  }, [items, isAdmin, vendedoresFiltro]);

  const toggleVendedorFiltro = (nombre) => {
    setVendedoresFiltro((prev) =>
      prev.includes(nombre) ? prev.filter((v) => v !== nombre) : [...prev, nombre]
    );
  };

  const handleSaved = (updated) => {
    setItems((prev) => {
      const next = prev.map((h) => (h.id === updated.id ? { ...h, ...updated } : h));
      // Si cambió el status y ya no calza con el filtro activo, lo quitamos de la lista.
      if (statusFiltro === "pendiente" && updated.status === "Completado") {
        return next.filter((h) => h.id !== updated.id);
      }
      if (statusFiltro === "completado" && updated.status !== "Completado") {
        return next.filter((h) => h.id !== updated.id);
      }
      return next;
    });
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
            {isAdmin ? "Todos los vendedores" : "Tus handshakes"} · {pendientes} por atender · encuesta de
            satisfacción al cliente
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
                  <div className="absolute z-20 mt-2 w-56 max-h-72 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg p-2">
                    {vendedoresFiltro.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setVendedoresFiltro([])}
                        className="w-full text-left px-2 py-1.5 text-xs font-bold text-[#ED1C24] hover:bg-red-50 rounded-lg mb-1"
                      >
                        Limpiar selección
                      </button>
                    )}
                    {vendedoresDisponibles.map((nombre) => (
                      <label
                        key={nombre}
                        className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={vendedoresFiltro.includes(nombre)}
                          onChange={() => toggleVendedorFiltro(nombre)}
                          className="accent-[#ED1C24]"
                        />
                        {nombre}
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

        {!loading && itemsVisibles.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm">No hay handshakes en este filtro.</p>
          </div>
        )}

        <div className="space-y-3">
          {itemsVisibles.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelected(h)}
              className="w-full text-left bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors px-5 py-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-black text-gray-400">Ticket # {h.ticket ?? "—"} /</span>
                  <span className="text-xs font-black text-gray-400">Folio del Boletín {h.folio ?? "—"}</span>
                  <StatusBadge status={h.status} />
                </div>
                <p className="font-black text-gray-900 truncate">{h.cliente_nombre || "Cliente"}</p>
                <p className="text-xs text-gray-500 truncate">
                  {isAdmin && h.vendedor_nombre ? `${h.vendedor_nombre} · ` : ""}
                  Técnico: {h.tecnico_nombre || "—"} · {fmtDate(h.fecha_trigger)}
                </p>
                {h.status === "Completado" && h.fecha_completado && (
                  <p className="text-xs text-emerald-600 font-bold truncate">
                    Encuesta respondida el {fmtDate(h.fecha_completado)}
                  </p>
                )}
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

import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import logoAR from "../assets/logo_ar.png";
import { apiGetMisCotizaciones, apiGetCotizacionDetalle } from "../lib/api";

/* ─── Helpers ────────────────────────────────────────────────── */
const STATUS_MAP = {
  Nueva:       { label: "Nueva",        cls: "bg-blue-100 text-blue-700" },
  Emitida:     { label: "Emitida",      cls: "bg-amber-100 text-amber-700" },
  FirmaPedido: { label: "Firma pedido", cls: "bg-green-100 text-green-700" },
  Cancelada:   { label: "Cancelada",    cls: "bg-red-100 text-red-600" },
};

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? { label: status ?? "—", cls: "bg-gray-100 text-gray-500" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black ${s.cls}`}>
      {s.label}
    </span>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("es-MX", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

function fmtMXN(n) {
  if (n == null || n === "") return "—";
  return new Intl.NumberFormat("es-MX", {
    style: "currency", currency: "MXN", minimumFractionDigits: 0,
  }).format(n);
}

/* ─── Detail drawer ──────────────────────────────────────────── */
function DetalleDrawer({ folio, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setData(null);
    setError(null);
    apiGetCotizacionDetalle(folio)
      .then(setData)
      .catch(() => setError("No se pudo cargar el detalle de esta cotización."))
      .finally(() => setLoading(false));
  }, [folio]);

  const equipos    = data?.items?.filter((i) => i.tipo?.toUpperCase() === "MAQUINA") ?? [];
  const accesorios = data?.items?.filter((i) => i.tipo?.toUpperCase() === "ACCESORIO") ?? [];

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* backdrop */}
      <div
        className="flex-1 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* panel */}
      <div className="w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right-8 duration-300">
        {/* sticky header */}
        <div className="sticky top-0 bg-[#231F20] text-white px-6 py-5 flex items-center justify-between z-10 shrink-0">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] font-bold mb-0.5">Cotización</p>
            <h2 className="text-xl font-black">Folio {folio}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition text-2xl leading-none w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/10"
          >
            ×
          </button>
        </div>

        {/* body */}
        {loading && (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="space-y-3 w-full px-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex-1 flex items-center justify-center px-6">
            <p className="text-sm text-red-500 text-center">{error}</p>
          </div>
        )}

        {data && (
          <div className="px-6 py-6 space-y-6">
            {/* Status + fecha + link */}
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={data.status} />
              <span className="text-xs text-gray-400">{fmtDate(data.fecha_creada)}</span>
              {(data.url_sheet || data.url_ultima_cotizacion) && (
                <a
                  href={data.url_sheet || data.url_ultima_cotizacion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto flex items-center gap-1 text-xs font-bold text-[#ED1C24] hover:underline"
                >
                  Abrir Google Sheet ↗
                </a>
              )}
            </div>

            {/* Cliente */}
            <section className="bg-gray-50 rounded-2xl p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Cliente</p>
              <p className="font-black text-gray-900 text-base">
                {data.contacto_nombre || "—"}
              </p>
              {data.empresa && (
                <p className="text-sm text-gray-600 mt-0.5">{data.empresa}</p>
              )}
              <div className="mt-2 space-y-0.5">
                {data.contacto_email && (
                  <p className="text-xs text-gray-400">{data.contacto_email}</p>
                )}
                {data.telefono && (
                  <p className="text-xs text-gray-400">{data.telefono}</p>
                )}
              </div>
            </section>

            {/* Equipos */}
            {equipos.length > 0 && (
              <section>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                  Equipo{equipos.length > 1 ? "s" : ""}
                </p>
                <div className="space-y-2">
                  {equipos.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between bg-gray-50 rounded-xl px-4 py-3 gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-sm text-gray-900 truncate">
                          {item.descripcion}
                        </p>
                        {item.codigo && (
                          <p className="text-xs text-gray-400 mt-0.5">{item.codigo}</p>
                        )}
                      </div>
                      {item.precio_unitario && (
                        <p className="text-sm font-bold text-gray-700 shrink-0">
                          {fmtMXN(item.precio_unitario)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Accesorios */}
            {accesorios.length > 0 && (
              <section>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                  Accesorios ({accesorios.length})
                </p>
                <div className="space-y-2">
                  {accesorios.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 truncate">{item.descripcion}</p>
                        {item.cantidad > 1 && (
                          <p className="text-xs text-gray-400">×{item.cantidad}</p>
                        )}
                      </div>
                      {item.total != null && (
                        <p className="text-sm text-gray-600 shrink-0">{fmtMXN(item.total)}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Resumen financiero */}
            {data.total && (
              <section className="bg-[#231F20] text-white rounded-2xl p-5 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3">
                  Resumen financiero
                </p>
                {data.subtotal_equipo > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Equipo</span>
                    <span>{fmtMXN(data.subtotal_equipo)}</span>
                  </div>
                )}
                {data.subtotal_accesorios > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Accesorios</span>
                    <span>{fmtMXN(data.subtotal_accesorios)}</span>
                  </div>
                )}
                {data.descuento_total > 0 && (
                  <div className="flex justify-between text-sm text-[#ED1C24]">
                    <span>Descuento</span>
                    <span>−{fmtMXN(data.descuento_total)}</span>
                  </div>
                )}
                {data.iva > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">IVA</span>
                    <span>{fmtMXN(data.iva)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center font-black text-lg pt-3 border-t border-white/10 mt-2">
                  <span>Total</span>
                  <span className="text-[#ED1C24]">{fmtMXN(data.total)}</span>
                </div>
              </section>
            )}

            {/* Archivos */}
            {data.archivos?.length > 0 && (
              <section>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                  Archivos ({data.archivos.length})
                </p>
                <div className="space-y-2">
                  {data.archivos.map((arch) => (
                    <a
                      key={arch.id}
                      href={arch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 transition-colors rounded-xl px-4 py-3"
                    >
                      <span className="text-lg">📄</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-800 truncate">{arch.nombre}</p>
                        <p className="text-xs text-gray-400 uppercase">{arch.tipo}</p>
                      </div>
                      <span className="text-[#ED1C24] text-xs font-bold shrink-0">Ver ↗</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Historial */}
            {data.historial?.length > 0 && (
              <section>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                  Historial ({data.historial.length})
                </p>
                <div className="relative pl-4">
                  {/* vertical line */}
                  <div className="absolute left-1.5 top-1 bottom-1 w-px bg-gray-200" />
                  <div className="space-y-4">
                    {data.historial.map((h, i) => (
                      <div key={i} className="relative">
                        {/* dot */}
                        <div className="absolute -left-[11px] top-1.5 w-2.5 h-2.5 rounded-full bg-white border-2 border-gray-300" />
                        <div className="bg-gray-50 rounded-xl px-4 py-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
                              STATUS_MAP[h.status]?.cls ?? "bg-gray-100 text-gray-500"
                            }`}>
                              {STATUS_MAP[h.status]?.label ?? h.status}
                            </span>
                            <span className="text-[11px] text-gray-400 shrink-0">
                              {fmtDate(h.created_at)}
                            </span>
                          </div>
                          {h.comentario && (
                            <p className="text-xs text-gray-600 mt-1">{h.comentario}</p>
                          )}
                          <p className="text-[11px] text-gray-400 mt-1">{h.usuario_email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main page ──────────────────────────────────────────────── */
export default function Cotizaciones() {
  const { user, vendedor, loading: authLoading } = useAuth();

  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [search, setSearch]             = useState("");
  const [selectedFolio, setSelectedFolio] = useState(null);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    apiGetMisCotizaciones(user.email)
      .then(setItems)
      .catch(() => setError("No se pudieron cargar las cotizaciones"))
      .finally(() => setLoading(false));
  }, [user?.email]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.folio?.toString().includes(q) ||
        it.contacto_nombre?.toLowerCase().includes(q) ||
        it.empresa?.toLowerCase().includes(q)
    );
  }, [items, search]);

  if (authLoading) return <div className="p-10 text-sm text-gray-400">Cargando sesión…</div>;
  if (!user) return <Login />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* ── Header — mismo estilo oscuro que Cotizador ── */}
      <header className="bg-[#231F20] text-white py-5 px-4 shadow-lg sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-4 group">
            <img src={logoAR} alt="Asia Robótica" className="h-12 object-contain" />
            <div className="flex flex-col">
              <h1 className="text-lg font-black tracking-tight uppercase leading-none">
                Asia <span className="text-[#ED1C24]">Robótica</span>
              </h1>
              <p className="text-[10px] text-gray-500 font-medium tracking-[0.2em] uppercase mt-1">
                Mis cotizaciones
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="text-xs font-bold text-white/50 hover:text-white transition px-3 py-2 rounded-xl hover:bg-white/10"
          >
            ← Nueva cotización
          </Link>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Mis cotizaciones</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {vendedor?.nombre ? `${vendedor.nombre} · ` : ""}
              {items.length} cotizaci{items.length !== 1 ? "ones" : "ón"} generada{items.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar folio, cliente o empresa…"
              className="w-full sm:w-72 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm">🔍</span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Skeleton */}
        {loading && (
          <div className="space-y-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Table */}
        {!loading && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-gray-400 text-sm">
                  {search.trim()
                    ? "Sin resultados para tu búsqueda"
                    : "Aún no tienes cotizaciones generadas en este sistema"}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-wider">
                        <th className="text-left px-5 py-3">Folio</th>
                        <th className="text-left px-4 py-3">Cliente</th>
                        <th className="text-left px-4 py-3 hidden md:table-cell">Empresa</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Fecha</th>
                        <th className="text-left px-4 py-3">Estado</th>
                        <th className="text-right px-4 py-3 hidden sm:table-cell">Total</th>
                        <th className="text-right px-5 py-3">Sheet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filtered.map((cot) => (
                        <tr
                          key={cot.id}
                          onClick={() => setSelectedFolio(cot.folio)}
                          className="hover:bg-gray-50 cursor-pointer transition-colors group"
                        >
                          <td className="px-5 py-4">
                            <span className="font-black text-gray-900 group-hover:text-[#ED1C24] transition-colors">
                              {cot.folio}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-medium text-gray-700 max-w-[160px] truncate">
                            {cot.contacto_nombre || "—"}
                          </td>
                          <td className="px-4 py-4 text-gray-500 max-w-[140px] truncate hidden md:table-cell">
                            {cot.empresa || "—"}
                          </td>
                          <td className="px-4 py-4 text-gray-400 whitespace-nowrap hidden sm:table-cell">
                            {fmtDate(cot.fecha_creada)}
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge status={cot.status} />
                          </td>
                          <td className="px-4 py-4 text-right font-bold text-gray-700 whitespace-nowrap hidden sm:table-cell">
                            {cot.total ? fmtMXN(cot.total) : "—"}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {cot.url_sheet ? (
                              <a
                                href={cot.url_sheet}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[#ED1C24] font-bold text-xs hover:underline"
                              >
                                Ver ↗
                              </a>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
                  Mostrando {filtered.length} de {items.length} cotizaciones
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Detail drawer */}
      {selectedFolio && (
        <DetalleDrawer
          folio={selectedFolio}
          onClose={() => setSelectedFolio(null)}
        />
      )}
    </div>
  );
}

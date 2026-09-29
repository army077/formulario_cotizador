import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import { apiGetMisCotizaciones, apiGetCotizacionesTodas, apiGetBoletines, apiGetBoletinRevisiones, apiGetVendedoresFolios } from "../lib/api";
import { COTIZACION_STATUS_ITEMS } from "../layout/navConfig";
import { StatusBadge, fmtDate, fmtMXN } from "../lib/cotizacionFormat";

/* ─── Main page ──────────────────────────────────────────────── */
export default function Cotizaciones() {
  const { user, vendedor, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || "";
  const isBoletines = statusFilter === "BoletinEnviado";

  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [ultimaRevisionPorFolio, setUltimaRevisionPorFolio] = useState({});
  const [vendedoresFiltro, setVendedoresFiltro] = useState(() => (
    isAdmin && user?.email ? [user.email.toLowerCase()] : []
  ));
  const [vendedoresDisponibles, setVendedoresDisponibles] = useState([]);
  const [vendedorMenuOpen, setVendedorMenuOpen] = useState(false);
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [paginacion, setPaginacion] = useState({ total: 0, totalPages: 0, pageSize: 20 });

  useEffect(() => {
    if (!user?.email) return;
    if (isAdmin && !mostrarTodos && vendedoresFiltro.length === 0) return;
    setLoading(true);
    setError(null);

    // Los boletines enviados vienen de un endpoint aparte (tabla "boletines").
    const request = isBoletines
      ? apiGetBoletines(isAdmin
          ? { vendedores: mostrarTodos ? [] : vendedoresFiltro, page: pagina }
          : { email: user.email, page: pagina })
      : isAdmin
        ? apiGetCotizacionesTodas(statusFilter, mostrarTodos ? [] : vendedoresFiltro, pagina)
      : apiGetMisCotizaciones(user.email, statusFilter, pagina);

    request
      .then((data) => {
        setItems(data.items || []);
        setPaginacion({
          total: data.total || 0,
          totalPages: data.totalPages || 0,
          pageSize: data.pageSize || 20,
        });
      })
      .catch(() => setError("No se pudieron cargar las cotizaciones"))
      .finally(() => setLoading(false));
  }, [user?.email, isAdmin, isBoletines, statusFilter, vendedoresFiltro, mostrarTodos, pagina]);

  useEffect(() => {
    if (!isAdmin) return;
    apiGetVendedoresFolios()
      .then((rows) => setVendedoresDisponibles(
        rows
          .filter((row) => row.vendedor_email)
          .sort((a, b) => (a.nombre_completo || a.vendedor_email).localeCompare(b.nombre_completo || b.vendedor_email))
      ))
      .catch(() => setVendedoresDisponibles([]));
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || !user?.email) return;
    setVendedoresFiltro([user.email.toLowerCase()]);
    setMostrarTodos(false);
  }, [isAdmin, user?.email]);

  useEffect(() => {
    setPagina(1);
  }, [statusFilter]);

  useEffect(() => {
    setPagina(1);
  }, [vendedoresFiltro]);

  // Para boletines: solo la última revisión (p. ej. R3) de cada uno.
  useEffect(() => {
    if (!isBoletines || items.length === 0) return;
    let cancelled = false;
    Promise.all(
      items.map((it) =>
        apiGetBoletinRevisiones(it.folio)
          .then((data) => {
            const revisiones = data?.revisiones ?? [];
            const ultima = revisiones[revisiones.length - 1] ?? null;
            return [it.folio, ultima];
          })
          .catch(() => [it.folio, null])
      )
    ).then((pairs) => {
      if (cancelled) return;
      setUltimaRevisionPorFolio(Object.fromEntries(pairs));
    });
    return () => { cancelled = true; };
  }, [isBoletines, items]);

  const toggleVendedorFiltro = (email) => {
    setMostrarTodos(false);
    setVendedoresFiltro((prev) =>
      prev.includes(email) ? prev.filter((v) => v !== email) : [...prev, email]
    );
  };

  const todosLosVendedores = vendedoresDisponibles.map((v) => v.vendedor_email.toLowerCase());

  const itemsVisibles = items;

  const statusLabel = COTIZACION_STATUS_ITEMS.find((s) => s.key === statusFilter)?.label || "Todas";

  if (authLoading) return <div className="p-10 text-sm text-gray-400">Cargando sesión…</div>;
  if (!user) return <Login />;

  return (
    <div className="min-h-full bg-slate-50">
      {/* ── Content ── */}
      <main className="max-w-5xl mx-auto w-full px-4 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-900">
              {isAdmin ? "Cotizaciones" : "Mis cotizaciones"} · {statusLabel}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {isAdmin ? "Todos los vendedores · " : vendedor?.nombre ? `${vendedor.nombre} · ` : ""}
              {paginacion.total} cotizaci{paginacion.total !== 1 ? "ones" : "ón"}
            </p>
          </div>

          {isAdmin && vendedoresDisponibles.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setVendedorMenuOpen((v) => !v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-colors border ${
                  mostrarTodos || vendedoresFiltro.length > 1
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                Vendedores{mostrarTodos || vendedoresFiltro.length > 0 ? ` (${mostrarTodos ? vendedoresDisponibles.length : vendedoresFiltro.length})` : ""}
              </button>

              {vendedorMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setVendedorMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-64 max-h-72 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg p-2">
                    <label className="flex items-center gap-2 px-2 py-1.5 text-xs font-bold text-[#ED1C24] hover:bg-red-50 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mostrarTodos}
                        onChange={(e) => {
                          setMostrarTodos(e.target.checked);
                          setVendedoresFiltro(e.target.checked ? todosLosVendedores : [user.email.toLowerCase()]);
                          setPagina(1);
                        }}
                        className="accent-[#ED1C24]"
                      />
                      Todos los vendedores
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarTodos(false);
                        setVendedoresFiltro([user.email.toLowerCase()]);
                        setPagina(1);
                      }}
                      className="w-full text-left px-2 py-1.5 text-xs font-bold text-gray-500 hover:bg-gray-50 rounded-lg mb-1"
                    >
                      Limpiar filtro (solo mis cotizaciones)
                    </button>
                    {vendedoresDisponibles.map((vendedorOption) => (
                      <label
                        key={vendedorOption.vendedor_email}
                        className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={mostrarTodos || vendedoresFiltro.includes(vendedorOption.vendedor_email.toLowerCase())}
                          onChange={() => toggleVendedorFiltro(vendedorOption.vendedor_email.toLowerCase())}
                          className="accent-[#ED1C24]"
                        />
                        {vendedorOption.nombre_completo || vendedorOption.vendedor_email}
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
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
            {itemsVisibles.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-gray-400 text-sm">
                  {isAdmin ? "No hay cotizaciones en este filtro" : "Aún no tienes cotizaciones generadas en este sistema"}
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
                        {isAdmin && <th className="text-left px-4 py-3 hidden md:table-cell">Vendedor</th>}
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Fecha</th>
                        <th className="text-left px-4 py-3">Estado</th>
                        {isBoletines && <th className="text-left px-4 py-3">Revisiones</th>}
                        <th className="text-right px-4 py-3 hidden sm:table-cell">Total</th>
                        <th className="text-right px-5 py-3">Sheet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {itemsVisibles.map((cot) => (
                        <tr
                          key={cot.id}
                          onClick={() => navigate(`/cotizaciones/${cot.folio}`)}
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
                          {isAdmin && (
                            <td className="px-4 py-4 text-gray-500 max-w-[140px] truncate hidden md:table-cell">
                              {cot.vendedor_nombre || cot.vendedor_email || "—"}
                            </td>
                          )}
                          <td className="px-4 py-4 text-gray-400 whitespace-nowrap hidden sm:table-cell">
                            {fmtDate(cot.fecha_creada)}
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge status={isBoletines ? "BoletinEnviado" : cot.status} />
                          </td>
                          {isBoletines && (
                            <td className="px-4 py-4">
                              {ultimaRevisionPorFolio[cot.folio] ? (
                                <span
                                  title={ultimaRevisionPorFolio[cot.folio].comentario || ultimaRevisionPorFolio[cot.folio].status}
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600"
                                >
                                  R{ultimaRevisionPorFolio[cot.folio].revision}
                                </span>
                              ) : (
                                <span className="text-gray-300 text-xs">—</span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-4 text-right font-bold text-gray-700 whitespace-nowrap hidden sm:table-cell">
                            {cot.total ? fmtMXN(cot.total) : "—"}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {(cot.url_sheet || cot.url_ultima_cotizacion) ? (
                              <a
                                href={cot.url_sheet || cot.url_ultima_cotizacion}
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
                <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400 flex items-center justify-between gap-3">
                  <span>
                    {paginacion.total} cotizaci{paginacion.total !== 1 ? "ones" : "ón"}
                  </span>
                  {paginacion.totalPages > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={pagina === 1}
                        onClick={() => setPagina((p) => Math.max(1, p - 1))}
                        className="px-2.5 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Anterior
                      </button>
                      <span className="font-bold text-gray-600">
                        Página {pagina} de {paginacion.totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={pagina >= paginacion.totalPages}
                        onClick={() => setPagina((p) => Math.min(paginacion.totalPages, p + 1))}
                        className="px-2.5 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Siguiente
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import { apiGetMisCotizaciones, apiGetBoletines, apiGetBoletinRevisiones } from "../lib/api";
import { COTIZACION_STATUS_ITEMS } from "../layout/navConfig";
import { StatusBadge, fmtDate, fmtMXN } from "../lib/cotizacionFormat";

/* ─── Main page ──────────────────────────────────────────────── */
export default function Cotizaciones() {
  const { user, vendedor, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || "";
  const isBoletines = statusFilter === "BoletinEnviado";

  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [ultimaRevisionPorFolio, setUltimaRevisionPorFolio] = useState({});

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    setError(null);

    // Los boletines enviados vienen de un endpoint aparte (tabla "boletines").
    const request = isBoletines
      ? apiGetBoletines().then((rows) =>
          rows.filter((r) => r.vendedor_email?.toLowerCase() === user.email.toLowerCase())
        )
      : apiGetMisCotizaciones(user.email);

    request
      .then(setItems)
      .catch(() => setError("No se pudieron cargar las cotizaciones"))
      .finally(() => setLoading(false));
  }, [user?.email, isBoletines]);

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

  const byStatus = useMemo(() => {
    if (isBoletines || !statusFilter) return items;
    return items.filter((it) => it.status === statusFilter);
  }, [items, statusFilter, isBoletines]);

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
            <h2 className="text-2xl font-black text-gray-900">Mis cotizaciones · {statusLabel}</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {vendedor?.nombre ? `${vendedor.nombre} · ` : ""}
              {byStatus.length} cotizaci{byStatus.length !== 1 ? "ones" : "ón"}
            </p>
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
            {byStatus.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-gray-400 text-sm">
                  Aún no tienes cotizaciones generadas en este sistema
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
                        {isBoletines && <th className="text-left px-4 py-3">Revisiones</th>}
                        <th className="text-right px-4 py-3 hidden sm:table-cell">Total</th>
                        <th className="text-right px-5 py-3">Sheet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {byStatus.map((cot) => (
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
                <div className="px-5 py-3 border-t border-gray-100 text-xs text-gray-400">
                  {byStatus.length} cotizaci{byStatus.length !== 1 ? "ones" : "ón"}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

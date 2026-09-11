import { Fragment, useCallback, useEffect, useState } from "react";
import { Search, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { fetchLegacyVendedores } from "../../lib/legacyUpnifyApi";

/* ============================================================
   Tabla genérica de solo lectura para consulta legacy Upnify:
   buscador + paginación + fila expandible de seguimientos.
   Admins ven además un selector para consultar la data de
   cualquier vendedor (por defecto solo ven la propia).
============================================================ */
export default function LegacyListPage({
  title,
  subtitle,
  columns,
  fetchList,
  fetchSeguimientos,
  rowKey = "upnify_tk",
  emptyMessage = "Sin resultados",
}) {
  const { isAdmin } = useAuth();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedKey, setExpandedKey] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [loadingSeg, setLoadingSeg] = useState(false);
  const [vendedores, setVendedores] = useState([]);
  const [vendedorSel, setVendedorSel] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    fetchLegacyVendedores()
      .then((data) => setVendedores(data.items || []))
      .catch(() => setVendedores([]));
  }, [isAdmin]);

  const selectedVendor = isAdmin ? vendedores.find((v) => v.vendedor_codigo === vendedorSel) : null;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchList({
        q,
        page,
        limit,
        vendedor: selectedVendor?.datacrm_username,
        tkUsuario: selectedVendor?.tk_usuario,
        correoEjecutivo: selectedVendor?.vendedor_email,
      });
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      setError(e?.response?.data?.error || "Error cargando datos");
    } finally {
      setLoading(false);
    }
  }, [fetchList, q, page, limit, selectedVendor]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [q, vendedorSel]);

  async function toggleSeguimientos(key) {
    if (expandedKey === key) {
      setExpandedKey(null);
      return;
    }
    setExpandedKey(key);
    if (!fetchSeguimientos) return;
    setLoadingSeg(true);
    try {
      const data = await fetchSeguimientos(key);
      setSeguimientos(data.items || []);
    } catch {
      setSeguimientos([]);
    } finally {
      setLoadingSeg(false);
    }
  }

  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const colSpan = columns.length + (fetchSeguimientos ? 1 : 0);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative max-w-md flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, correo, teléfono, empresa…"
            className="w-full bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-300"
          />
        </div>
        {isAdmin && (
          <select
            value={vendedorSel}
            onChange={(e) => setVendedorSel(e.target.value)}
            className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-300"
          >
            <option value="">Todos los vendedores</option>
            {vendedores.map((v) => (
              <option key={v.vendedor_codigo} value={v.vendedor_codigo}>
                {v.nombre_completo}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              {fetchSeguimientos && <th className="w-8" />}
              {columns.map((c) => (
                <th key={c.key} className="text-left px-4 py-2 font-medium whitespace-nowrap">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr>
                <td colSpan={colSpan} className="px-4 py-8 text-center text-gray-400">
                  <Loader2 size={16} className="inline animate-spin mr-2" /> Cargando…
                </td>
              </tr>
            )}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={colSpan} className="px-4 py-8 text-center text-gray-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
            {!loading &&
              items.map((item) => {
                const key = item[rowKey];
                const isOpen = expandedKey === key;
                return (
                  <Fragment key={key}>
                    <tr className="hover:bg-gray-50">
                      {fetchSeguimientos && (
                        <td className="px-2">
                          <button
                            type="button"
                            onClick={() => toggleSeguimientos(key)}
                            className="text-gray-400 hover:text-gray-700"
                          >
                            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </button>
                        </td>
                      )}
                      {columns.map((c) => (
                        <td key={c.key} className="px-4 py-2.5 text-gray-700 whitespace-nowrap">
                          {c.render ? c.render(item) : item[c.key] ?? "—"}
                        </td>
                      ))}
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={colSpan} className="bg-gray-50 px-6 py-3">
                          {loadingSeg ? (
                            <p className="text-xs text-gray-400">Cargando seguimientos…</p>
                          ) : seguimientos.length === 0 ? (
                            <p className="text-xs text-gray-400">Sin seguimientos registrados en Upnify.</p>
                          ) : (
                            <ul className="space-y-2 max-h-72 overflow-y-auto">
                              {seguimientos.map((s) => (
                                <li key={s.tk_seguimiento} className="text-xs">
                                  <span className="text-gray-400">
                                    {s.fecha_hora ? new Date(s.fecha_hora).toLocaleString("es-MX") : "—"}
                                  </span>{" "}
                                  <span className="font-medium text-gray-700">{s.ejecutivo_nombre || "—"}</span>
                                  <p className="text-gray-600 mt-0.5 whitespace-pre-wrap">
                                    {s.seguimiento_texto || s.categoria || "—"}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
        <span>
          {total} registro{total === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-2.5 py-1 rounded-lg border border-gray-200 disabled:opacity-40"
          >
            Anterior
          </button>
          <span>
            Página {page} de {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-2.5 py-1 rounded-lg border border-gray-200 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}

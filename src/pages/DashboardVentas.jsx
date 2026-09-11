import { useEffect, useMemo, useState } from "react";
import { BarChart3, TrendingUp, Percent, Receipt, X, ChevronLeft, ChevronRight, Cog, Users, Download } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { apiGetVentasVendedorResumen, apiGetVentasVendedorPedidos, apiGetVentasVendedorExport } from "../lib/ventasDashboardApi";
import { fmtMXN, fmtDate } from "../lib/cotizacionFormat";
import { downloadCsv } from "../lib/exportCsv";
import MexicoTileMap from "../components/MexicoTileMap";
import DateInputMX from "../components/DateInputMX";

function KpiCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-4 flex-1 min-w-[180px]">
      <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-2">
        <Icon size={14} />
        {label}
      </div>
      <p className="text-2xl font-black text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function fmtMes(mes) {
  if (!mes) return "—";
  const [y, m] = mes.split("-");
  const nombre = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("es-MX", {
    month: "long", year: "numeric",
  });
  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
}

function fmtPct(n) {
  if (n == null) return "—";
  return `${(Number(n) * 100).toFixed(1)}%`;
}

// Barra horizontal simple (sin dependencias de charting), estilo Shopify.
function BarRow({ label, value, max, sub, highlight, active, onClick }) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0;
  const clicable = !!onClick;
  return (
    <div
      onClick={onClick}
      className={`py-2 ${clicable ? "cursor-pointer rounded-lg px-2 -mx-2 hover:bg-gray-50" : ""} ${active ? "bg-gray-50 ring-1 ring-gray-200" : ""}`}
    >
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="font-medium text-gray-800 truncate">{label}</span>
        <span className="font-semibold text-gray-900">{fmtMXN(value)}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${highlight ? "bg-gray-900" : "bg-emerald-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function FiltroChip({ label, onClear }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-1.5 bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-full hover:bg-gray-700 transition-colors"
    >
      {label}
      <X size={12} />
    </button>
  );
}

const PAGE_SIZE = 15;

const EXPORT_COLUMNS = [
  { key: "boletin_folio", header: "boletin_folio" },
  { key: "maquina", header: "maquina" },
  { key: "status_actual", header: "status_actual" },
  { key: "fecha_emision", header: "fecha_emision" },
  { key: "vendedor_codigo", header: "vendedor_codigo" },
  { key: "vendedor_nombre", header: "vendedor_nombre" },
  { key: "vendedor_region", header: "vendedor_region" },
  { key: "contacto_nombre", header: "contacto_nombre" },
  { key: "contacto_email", header: "contacto_email" },
  { key: "telefono", header: "telefono" },
  { key: "empresa", header: "empresa" },
  { key: "ciudad", header: "ciudad" },
  { key: "estado", header: "estado" },
  { key: "pais", header: "pais" },
  { key: "moneda", header: "moneda" },
  { key: "tipo_cambio", header: "tipo_cambio" },
  { key: "subtotal_equipo", header: "subtotal_equipo" },
  { key: "subtotal_accesorios", header: "subtotal_accesorios" },
  { key: "subtotal_logistica", header: "subtotal_logistica" },
  { key: "descuento_total", header: "descuento_total" },
  { key: "iva", header: "iva" },
  { key: "total", header: "total" },
  { key: "subtotal_venta", header: "subtotal_venta" },
  { key: "url_sheet", header: "url_sheet" },
  { key: "monto_nd_mxn", header: "monto_nd_mxn" },
  { key: "nivel_vta", header: "nivel_vta" },
  { key: "rol", header: "rol" },
  { key: "porcentaje_aplicado", header: "porcentaje_aplicado" },
];

export default function DashboardVentas() {
  const { isAdmin, vendedor } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [vendedoresFiltro, setVendedoresFiltro] = useState([]);
  const [estadosFiltro, setEstadosFiltro] = useState([]);
  const [maquinasFiltro, setMaquinasFiltro] = useState([]);
  const [mesesFiltro, setMesesFiltro] = useState([]);
  const [desdeFiltro, setDesdeFiltro] = useState("");
  const [hastaFiltro, setHastaFiltro] = useState("");
  const [compartidas, setCompartidas] = useState(false);

  const [pedidos, setPedidos] = useState(null);
  const [pedidosLoading, setPedidosLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [exportando, setExportando] = useState(false);

  function toggleEnArray(arr, valor, setter) {
    setter(arr.includes(valor) ? arr.filter((v) => v !== valor) : [...arr, valor]);
  }

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiGetVentasVendedorResumen({
      vendedores: vendedoresFiltro,
      compartidas,
      desde: desdeFiltro || undefined,
      hasta: hastaFiltro || undefined,
      maquinas: maquinasFiltro,
      meses: mesesFiltro,
      estados: estadosFiltro,
    })
      .then(setData)
      .catch((err) => setError(err?.response?.data?.error || "Error cargando el dashboard"))
      .finally(() => setLoading(false));
  }, [vendedoresFiltro, compartidas, desdeFiltro, hastaFiltro, maquinasFiltro, mesesFiltro, estadosFiltro]);

  // Al cambiar cualquier filtro, siempre regresar a la página 1.
  useEffect(() => {
    setPage(1);
  }, [vendedoresFiltro, estadosFiltro, maquinasFiltro, mesesFiltro, desdeFiltro, hastaFiltro, compartidas]);

  useEffect(() => {
    setPedidosLoading(true);
    apiGetVentasVendedorPedidos({
      vendedores: vendedoresFiltro,
      estados: estadosFiltro,
      page,
      limit: PAGE_SIZE,
      compartidas,
      desde: desdeFiltro || undefined,
      hasta: hastaFiltro || undefined,
      maquinas: maquinasFiltro,
      meses: mesesFiltro,
    })
      .then(setPedidos)
      .catch(() => setPedidos({ items: [], total: 0 }))
      .finally(() => setPedidosLoading(false));
  }, [vendedoresFiltro, estadosFiltro, maquinasFiltro, mesesFiltro, desdeFiltro, hastaFiltro, page, compartidas]);

  const maxPorVendedor = useMemo(
    () => Math.max(0, ...(data?.porVendedor || []).map((v) => Number(v.total_ventas))),
    [data]
  );
  const maxPorMes = useMemo(
    () => Math.max(0, ...(data?.porMes || []).map((m) => Number(m.total_ventas))),
    [data]
  );
  const maxPorMaquina = useMemo(
    () => Math.max(0, ...(data?.porMaquina || []).map((m) => Number(m.monto))),
    [data]
  );

  const totalPaginas = Math.max(1, Math.ceil((pedidos?.total || 0) / PAGE_SIZE));

  const handleExportar = async () => {
    setExportando(true);
    try {
      const { items } = await apiGetVentasVendedorExport({
        vendedores: vendedoresFiltro,
        compartidas,
        desde: desdeFiltro || undefined,
        hasta: hastaFiltro || undefined,
        maquinas: maquinasFiltro,
        meses: mesesFiltro,
        estados: estadosFiltro,
      });
      const fecha = new Date().toISOString().slice(0, 10);
      const sufijo = compartidas ? "reparto-real" : "titular";
      downloadCsv(items, EXPORT_COLUMNS, `ventas-vendedor_${sufijo}_${fecha}.csv`);
    } catch {
      setError("No se pudo generar el reporte");
    } finally {
      setExportando(false);
    }
  };

  if (loading && !data) {
    return <div className="p-6 text-sm text-gray-400">Cargando dashboard de ventas…</div>;
  }

  if (error) {
    return <div className="p-6 text-sm text-red-500">{error}</div>;
  }

  const kpis = data?.kpis || {};

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <BarChart3 size={20} />
            Ventas por vendedor
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Desde agosto 2026 · Subtotal de venta (equipo + accesorios − descuentos, sin flete ni IVA) · MXN
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleExportar}
            disabled={exportando}
            title={
              compartidas
                ? "Descarga el detalle con reparto real (un renglón por vendedor involucrado)"
                : "Descarga el detalle de boletines con los filtros actuales"
            }
            className="flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border bg-white text-gray-600 border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-60"
          >
            <Download size={15} />
            {exportando ? "Generando…" : "Descargar reporte"}
          </button>

          <button
            type="button"
            onClick={() => setCompartidas((v) => !v)}
            title="Reparte el subtotal de venta entre el titular y los vendedores compartidos (cotizacion_compartida), en vez de dárselo todo al titular"
            className={
              "flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border transition-colors " +
              (compartidas ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50")
            }
          >
            <Users size={15} />
            Reparto real (compartidas)
          </button>

          {isAdmin && vendedoresFiltro.length > 0 && (
            <button
              type="button"
              onClick={() => setVendedoresFiltro([])}
              className="flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border bg-white text-gray-600 border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Quitar vendedores ({vendedoresFiltro.length})
            </button>
          )}
        </div>
      </div>

      {/* Rango de fechas */}
      <div className="flex items-center gap-3 flex-wrap bg-white border border-gray-200/80 rounded-xl px-4 py-3">
        <span className="text-xs font-semibold text-gray-500">Rango de fechas:</span>
        <label className="flex items-center gap-1.5 text-xs text-gray-500">
          Desde
          <DateInputMX value={desdeFiltro} onChange={setDesdeFiltro} min="2026-08-01" />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-gray-500">
          Hasta
          <DateInputMX value={hastaFiltro} onChange={setHastaFiltro} min="2026-08-01" />
        </label>
        {(desdeFiltro || hastaFiltro) && (
          <button
            type="button"
            onClick={() => { setDesdeFiltro(""); setHastaFiltro(""); }}
            className="text-xs text-gray-400 hover:text-gray-600 underline"
          >
            Limpiar fechas
          </button>
        )}
      </div>

      {compartidas && (
        <div className="bg-gray-50 border border-gray-200 text-gray-600 text-xs rounded-lg px-4 py-2.5">
          Vista de <strong>reparto real</strong>: el subtotal de venta se divide entre el vendedor titular y los vendedores con
          los que compartió la cotización, según el % registrado en cada caso.
        </div>
      )}

      {!isAdmin && !vendedor && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-lg px-4 py-3">
          No encontramos tu perfil de vendedor asociado a este correo, así que no hay ventas que mostrar.
        </div>
      )}

      {/* Filtros activos (drill-down desde mapa/gráficas + selección de máquinas/meses) */}
      {(vendedoresFiltro.length > 0 || estadosFiltro.length > 0 || maquinasFiltro.length > 0 || mesesFiltro.length > 0) && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-400 font-medium">Filtrando por:</span>
          {vendedoresFiltro.map((codigo) => {
            const nombre = data?.porVendedor?.find((v) => v.vendedor_codigo === codigo)?.vendedor_nombre || codigo;
            return (
              <FiltroChip
                key={codigo}
                label={`Vendedor: ${nombre}`}
                onClear={() => toggleEnArray(vendedoresFiltro, codigo, setVendedoresFiltro)}
              />
            );
          })}
          {estadosFiltro.map((code) => {
            const nombre = code === "OTRO"
              ? "Otro / Internacional"
              : (data?.porEstado?.find((e) => e.code === code)?.nombre || code);
            return (
              <FiltroChip
                key={code}
                label={`Estado: ${nombre}`}
                onClear={() => toggleEnArray(estadosFiltro, code, setEstadosFiltro)}
              />
            );
          })}
          {maquinasFiltro.map((m) => (
            <FiltroChip key={m} label={`Máquina: ${m}`} onClear={() => toggleEnArray(maquinasFiltro, m, setMaquinasFiltro)} />
          ))}
          {mesesFiltro.map((m) => (
            <FiltroChip key={m} label={`Mes: ${fmtMes(m)}`} onClear={() => toggleEnArray(mesesFiltro, m, setMesesFiltro)} />
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className="flex flex-wrap gap-4">
        <KpiCard
          icon={TrendingUp}
          label="Venta total"
          value={fmtMXN(kpis.total_ventas)}
          sub={data?.vendedoresActuales?.length ? "Vendedor(es) seleccionado(s)" : "Todos los vendedores"}
        />
        <KpiCard
          icon={Receipt}
          label="Boletines"
          value={kpis.num_boletines ?? 0}
          sub="Cotizaciones con boletín enviado"
        />
        <KpiCard
          icon={BarChart3}
          label="Ticket promedio"
          value={fmtMXN(kpis.ticket_promedio)}
        />
        <KpiCard
          icon={Percent}
          label="Nivel de venta promedio"
          value={fmtPct(kpis.nivel_venta_promedio)}
          sub="vs. descuento otorgado"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mapa por estado */}
        <div className="bg-white rounded-xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-900">Ventas por ubicación</h2>
            {estadosFiltro.length > 0 && (
              <button
                type="button"
                onClick={() => setEstadosFiltro([])}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Limpiar ({estadosFiltro.length})
              </button>
            )}
          </div>
          {data?.porEstado?.length ? (
            <MexicoTileMap
              porEstado={data.porEstado}
              seleccionados={estadosFiltro}
              onToggle={(code) => toggleEnArray(estadosFiltro, code, setEstadosFiltro)}
              otro={data.porEstado.find((e) => e.code === "OTRO")}
            />
          ) : (
            <p className="text-sm text-gray-400">Sin ventas registradas en este periodo.</p>
          )}
        </div>

        {/* Por máquina */}
        <div className="bg-white rounded-xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Cog size={15} />
              Ventas por modelo de máquina
            </h2>
            {maquinasFiltro.length > 0 && (
              <button
                type="button"
                onClick={() => setMaquinasFiltro([])}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Limpiar ({maquinasFiltro.length})
              </button>
            )}
          </div>
          {data?.porMaquina?.length ? (
            <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
              {data.porMaquina.map((m) => (
                <BarRow
                  key={m.maquina}
                  label={m.maquina || "Sin modelo"}
                  value={Number(m.monto)}
                  max={maxPorMaquina}
                  sub={`${m.num_pedidos} pedidos`}
                  active={maquinasFiltro.includes(m.maquina)}
                  onClick={() => toggleEnArray(maquinasFiltro, m.maquina, setMaquinasFiltro)}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Sin datos de máquinas en este periodo.</p>
          )}
        </div>
      </div>

      {/* Por vendedor (solo admin) */}
      {data?.porVendedor?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-900">Venta por vendedor</h2>
            {vendedoresFiltro.length > 0 && (
              <button
                type="button"
                onClick={() => setVendedoresFiltro([])}
                className="text-xs text-gray-400 hover:text-gray-600 underline"
              >
                Limpiar ({vendedoresFiltro.length})
              </button>
            )}
          </div>
          <div className="divide-y divide-gray-50">
            {data.porVendedor.map((v) => (
              <BarRow
                key={v.vendedor_codigo}
                label={v.vendedor_nombre}
                value={Number(v.total_ventas)}
                max={maxPorVendedor}
                sub={`${v.num_boletines} boletines · nivel prom. ${fmtPct(v.nivel_venta_promedio)}`}
                active={vendedoresFiltro.includes(v.vendedor_codigo)}
                onClick={() => toggleEnArray(vendedoresFiltro, v.vendedor_codigo, setVendedoresFiltro)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Por mes */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-900">Venta por mes</h2>
          {mesesFiltro.length > 0 && (
            <button
              type="button"
              onClick={() => setMesesFiltro([])}
              className="text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Limpiar ({mesesFiltro.length})
            </button>
          )}
        </div>
        {data?.porMes?.length ? (
          <div className="divide-y divide-gray-50">
            {data.porMes.map((m) => (
              <BarRow
                key={m.mes}
                label={fmtMes(m.mes)}
                value={Number(m.total_ventas)}
                max={maxPorMes}
                sub={`${m.num_boletines} boletines`}
                active={mesesFiltro.includes(m.mes)}
                onClick={() => toggleEnArray(mesesFiltro, m.mes, setMesesFiltro)}
                highlight
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">Sin ventas registradas en este periodo.</p>
        )}
      </div>

      {/* Desglose por pedido */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-900">Desglose por pedido</h2>
          <span className="text-xs text-gray-400">{pedidos?.total ?? 0} pedidos</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                <th className="py-2 pr-3 font-medium">Folio</th>
                <th className="py-2 pr-3 font-medium">Cliente</th>
                <th className="py-2 pr-3 font-medium">Ubicación</th>
                <th className="py-2 pr-3 font-medium">Vendedor</th>
                <th className="py-2 pr-3 font-medium">Máquina</th>
                <th className="py-2 pr-3 font-medium">Fecha</th>
                <th className="py-2 pr-3 font-medium text-right">{compartidas ? "Venta atribuida" : "Subtotal venta"}</th>
                <th className="py-2 font-medium text-right">Nivel</th>
              </tr>
            </thead>
            <tbody>
              {pedidosLoading ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-gray-400">Cargando…</td>
                </tr>
              ) : pedidos?.items?.length ? (
                pedidos.items.map((p) => (
                  <tr key={`${p.folio}-${p.vendedor_codigo}`} className="border-b border-gray-50 hover:bg-gray-50/60">
                    <td className="py-2 pr-3 font-semibold text-gray-900">{p.folio}</td>
                    <td className="py-2 pr-3 text-gray-700 truncate max-w-[160px]">{p.cliente || p.contacto_nombre || "—"}</td>
                    <td className="py-2 pr-3 text-gray-500">{[p.ciudad, p.estado].filter(Boolean).join(", ") || "—"}</td>
                    <td className="py-2 pr-3 text-gray-500">
                      {p.vendedor_nombre}
                      {compartidas && p.rol && (
                        <span
                          className={
                            "ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded " +
                            (p.rol === "TITULAR" ? "bg-gray-100 text-gray-500" : "bg-amber-50 text-amber-600")
                          }
                        >
                          {p.rol === "TITULAR"
                            ? "Titular"
                            : p.rol === "TITULAR_COMPARTIDO"
                            ? `Titular + Compartido ${Number(p.porcentaje_aplicado)}%`
                            : `Compartido ${Number(p.porcentaje_aplicado)}%`}
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-gray-500">{p.maquina || "—"}</td>
                    <td className="py-2 pr-3 text-gray-500">{fmtDate(p.fecha_emision)}</td>
                    <td className="py-2 pr-3 text-right font-semibold text-gray-900">
                      {fmtMXN(compartidas ? p.venta_repartida : p.subtotal_venta)}
                    </td>
                    <td className="py-2 text-right text-gray-500">{fmtPct(p.nivel_venta)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-gray-400">Sin pedidos con estos filtros.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pedidos?.total > PAGE_SIZE && (
          <div className="flex items-center justify-between mt-4 text-sm">
            <span className="text-gray-400 text-xs">Página {page} de {totalPaginas}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-30 hover:bg-gray-50"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                disabled={page >= totalPaginas}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-30 hover:bg-gray-50"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


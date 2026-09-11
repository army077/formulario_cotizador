import { api } from "./api";

/**
 * Dashboard de ventas por vendedor (solo agosto 2026 en adelante).
 * El backend acota automáticamente por vendedor si el usuario no es admin.
 * compartidas=true reparte el subtotal_venta entre titular y vendedores
 * compartidos según cotizacion_compartida, en vez de dárselo todo al titular.
 */
export async function apiGetVentasVendedorResumen({ vendedor, vendedores, compartidas, desde, hasta, maquinas, meses, estados } = {}) {
  const params = {};
  if (vendedor) params.vendedor = vendedor;
  if (vendedores?.length) params.vendedores = vendedores.join(",");
  if (compartidas) params.compartidas = "1";
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  if (maquinas?.length) params.maquinas = maquinas.join(",");
  if (meses?.length) params.meses = meses.join(",");
  if (estados?.length) params.estados = estados.join(",");
  const { data } = await api.get("/ventas-vendedor/resumen", { params });
  return data;
}

/**
 * Desglose por pedido (folio), con drill-down opcional por estado(s) (código
 * de 3 letras del tile-map, multi-select) o por código de máquina, además de
 * rango de fechas y filtros multi-valor de máquina(s)/mes(es).
 */
export async function apiGetVentasVendedorPedidos({
  vendedor, vendedores, estados, maquina, page, limit, compartidas, desde, hasta, maquinas, meses,
} = {}) {
  const params = {};
  if (vendedor) params.vendedor = vendedor;
  if (vendedores?.length) params.vendedores = vendedores.join(",");
  if (estados?.length) params.estados = estados.join(",");
  if (maquina) params.maquina = maquina;
  if (page) params.page = page;
  if (limit) params.limit = limit;
  if (compartidas) params.compartidas = "1";
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  if (maquinas?.length) params.maquinas = maquinas.join(",");
  if (meses?.length) params.meses = meses.join(",");
  const { data } = await api.get("/ventas-vendedor/pedidos", { params });
  return data;
}

/**
 * Reporte plano para exportar a Excel/CSV, con los mismos filtros del
 * dashboard. compartidas=true reparte subtotal_venta y repite el folio
 * una fila por vendedor involucrado (igual que /pedidos).
 */
export async function apiGetVentasVendedorExport({ vendedor, vendedores, compartidas, desde, hasta, maquinas, meses, estados } = {}) {
  const params = {};
  if (vendedor) params.vendedor = vendedor;
  if (vendedores?.length) params.vendedores = vendedores.join(",");
  if (compartidas) params.compartidas = "1";
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;
  if (maquinas?.length) params.maquinas = maquinas.join(",");
  if (estados?.length) params.estados = estados.join(",");
  if (meses?.length) params.meses = meses.join(",");
  const { data } = await api.get("/ventas-vendedor/export", { params });
  return data;
}


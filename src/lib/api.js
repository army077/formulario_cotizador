import axios from "axios";
import { auth } from "./firebase";

const API_BASE = "https://desarrollotecnologicoar.com/api19";

export const api = axios.create({
  baseURL: API_BASE,
});

// Interceptor: mete Bearer Firebase ID Token
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* =========================
   GET info vendedor
========================= */
export async function apiGetInfoVendedor(codigoVendedor) {
  try {
    const res = await fetch(
      `${API_BASE}/vendedores-folios/${codigoVendedor}`
    );
    if (!res.ok) throw new Error("Error al obtener vendedor");
    return await res.json();
  } catch (error) {
    console.error("apiGetInfoVendedor:", error);
    return null;
  }
}

/* =========================
   GET catalogo
========================= */
export const apiGetCatalogoEquipos = async () => {
  const res = await fetch("https://desarrollotecnologicoar.com/api19/cotizaciones/catalogo-equipos");
  const data = await res.json();

  if (!data.ok) {
    throw new Error(data.error || "Error obteniendo catálogo de equipos");
  }

  return data;
};

/* =========================
   GET siguiente folio
========================= */
export async function apiGetSigFolio(codigoVendedor) {
  try {
    const res = await fetch(
      `${API_BASE}/vendedores-folios/${codigoVendedor}/ultimo-folio`
    );
    if (!res.ok) throw new Error("Error al obtener folio");
    const data = await res.json();
    return data?.siguiente_folio ?? null;
  } catch (error) {
    console.error("apiGetSigFolio:", error);
    return null;
  }
}

/* =========================
   POST crear cotización
========================= */
export async function apiCrearCotizacion(payload) {
  try {
    const res = await fetch(`${API_BASE}/cotizaciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Error al crear cotización");
    return await res.json();
  } catch (error) {
    console.error("apiCrearCotizacion:", error);
    return null;
  }
}

export async function apiCrearCotizacionesConItems(payload) {
  try {
    const res = await fetch(`${API_BASE}/cotizaciones/crear-cotizacion-grupos/con-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Error al crear cotizaciones con items");
    return await res.json();
  } catch (error) {
    console.error("apiCrearCotizacionesConItems:", error);
    return null;
  }
}

export async function apiGuardarUrlSheet(folio, url_sheet) {
  try {
    const res = await fetch(`${API_BASE}/cotizaciones/${folio}/url-sheet`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url_sheet }),
    });

    if (!res.ok) throw new Error("Error guardando url_sheet");
    return await res.json();
  } catch (error) {
    console.error("apiGuardarUrlSheet:", error);
    return null;
  }
}

/* =========================
   POST incrementar folio
========================= */
export async function apiIncrementarFolio(codigoVendedor) {
  try {
    const res = await fetch(
      `${API_BASE}/vendedores-folios/${codigoVendedor}/siguiente-folio`,
      { method: "POST" }
    );
    if (!res.ok) throw new Error("Error al incrementar folio");
    return true;
  } catch (error) {
    console.error("apiIncrementarFolio:", error);
    return false;
  }
}

/* =========================
   POST agregar item
========================= */
export async function apiAgregarItemCotizacion(folio, payload) {
  try {
    const res = await fetch(
      `${API_BASE}/cotizacion-items/${folio}/items`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) throw new Error("Error al agregar item");
    return await res.json();
  } catch (error) {
    console.error("apiAgregarItemCotizacion:", error);
    return null;
  }
}

/* =========================
   ADMIN — catalogo_equipos CRUD
   Requiere rol "admin" en la tabla usuarios
========================= */

export const apiGetCatalogoEquiposAdmin = () =>
  api.get("/catalogo-equipos").then((r) => r.data);

export const apiCreateEquipo = (payload) =>
  api.post("/catalogo-equipos", payload).then((r) => r.data);

export const apiUpdateEquipo = (id, payload) =>
  api.put(`/catalogo-equipos/${id}`, payload).then((r) => r.data);

export const apiDeleteEquipo = (id) =>
  api.delete(`/catalogo-equipos/${id}`).then((r) => r.data);

/* =========================
   Cotizaciones por vendedor + detalle
========================= */
export const apiGetMisCotizaciones = (email, status, page = 1) =>
  api
    .get(`/cotizaciones/por-vendedor/${encodeURIComponent(email)}`, {
      params: { ...(status ? { status } : {}), page },
    })
    .then((r) => r.data);

// Admin/coordinador: todas las cotizaciones, opcionalmente filtradas por status y/o vendedores
export const apiGetCotizacionesTodas = (status, vendedores, page = 1) =>
  api
    .get(`/cotizaciones`, {
      params: {
        ...(status ? { status } : {}),
        ...(vendedores?.length ? { vendedores: vendedores.join(",") } : {}),
        page,
      },
    })
    .then((r) => r.data);

export const apiGetCotizacionDetalle = (folio) =>
  api.get(`/cotizaciones/${folio}`).then((r) => r.data);

// Lista completa de vendedores (para poblar filtros de admin/coordinador)
export const apiGetVendedoresFolios = () =>
  api.get(`/vendedores-folios`).then((r) => r.data);

/* =========================
   Boletines (emitidos)
========================= */
// email → bandeja de un vendedor; vendedores → admin/coordinador filtrando por varios a la vez
export const apiGetBoletines = ({ email, vendedores, status, page = 1 } = {}) =>
  api
    .get(`/cotizaciones/boletines/`, {
      params: {
        ...(email ? { email } : {}),
        ...(vendedores?.length ? { vendedores: vendedores.join(",") } : {}),
        ...(status ? { status } : {}),
        page,
      },
    })
    .then((r) => r.data);

export const apiGetBoletinRevisiones = (folio) =>
  api.get(`/boletin-revisiones/${folio}`).then((r) => r.data);

/* =========================
   Handshakes (encuesta de satisfacción)
========================= */
export const apiGetHandshakes = (email, status) =>
  api
    .get(`/handshakes/vendedor/${encodeURIComponent(email)}`, { params: status ? { status } : {} })
    .then((r) => r.data);

export const apiGetHandshakesTodos = (status) =>
  api.get(`/handshakes/todos`, { params: status ? { status } : {} }).then((r) => r.data);

/* =========================
   Cancelación de boletín (solicitud vendedor → autorización admin/coordinador)
========================= */
export const apiSolicitarCancelacionBoletin = (folio, payload) =>
  api.post(`/solicitudes-cancelacion/boletin/${folio}`, payload).then((r) => r.data);

export const apiGetSolicitudCancelacion = (folio) =>
  api.get(`/solicitudes-cancelacion/boletin/${folio}`).then((r) => r.data);

export const apiEjecutarCancelacionBoletin = (folio, payload) =>
  api.post(`/boletin-revisiones/${folio}/cancelar`, payload).then((r) => r.data);

// Admin/coordinador: todas las solicitudes (opcionalmente filtradas por status)
export const apiGetSolicitudesCancelacionTodas = (status) =>
  api.get(`/solicitudes-cancelacion`, { params: status ? { status } : {} }).then((r) => r.data);

// Vendedor: solo sus propias solicitudes
export const apiGetMisSolicitudesCancelacion = (email) =>
  api.get(`/solicitudes-cancelacion/vendedor/${encodeURIComponent(email)}`).then((r) => r.data);

export const apiResolverSolicitudCancelacion = (id, payload) =>
  api.put(`/solicitudes-cancelacion/${id}/resolver`, payload).then((r) => r.data);

export const apiGetHandshakeDetalle = (id) =>
  api.get(`/handshakes/${id}`).then((r) => r.data);

export const apiMarcarHandshakeContactado = (id) =>
  api.put(`/handshakes/${id}/contactado`).then((r) => r.data);

export const apiGuardarEncuestaHandshake = (id, payload) =>
  api.post(`/handshakes/${id}/encuesta`, payload).then((r) => r.data);

export const apiGetHandshakeEncuesta = (id) =>
  api.get(`/handshakes/${id}/encuesta`).then((r) => r.data);

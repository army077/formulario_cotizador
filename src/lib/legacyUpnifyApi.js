import { api } from "./api";

/* ============================================================
   API — Legacy Upnify (solo lectura)
   Consulta histórica de contactos/clientes/ventas/compartidos
   de la BD legacy de Upnify (upnify_legacy en api19).
============================================================ */

export async function fetchLegacyContactos({ q, page, limit, vendedor, correoEjecutivo }) {
  const { data } = await api.get("/upnify-legacy/contactos", {
    params: { q, page, limit, vendedor, correo_ejecutivo: correoEjecutivo },
  });
  return data;
}

export async function fetchLegacyContactoSeguimientos(tk) {
  const { data } = await api.get(`/upnify-legacy/contactos/${encodeURIComponent(tk)}/seguimientos`);
  return data;
}

export async function fetchLegacyClientes({ q, page, limit, vendedor, correoEjecutivo }) {
  const { data } = await api.get("/upnify-legacy/clientes", {
    params: { q, page, limit, vendedor, correo_ejecutivo: correoEjecutivo },
  });
  return data;
}

export async function fetchLegacyClienteSeguimientos(tk) {
  const { data } = await api.get(`/upnify-legacy/clientes/${encodeURIComponent(tk)}/seguimientos`);
  return data;
}

export async function fetchLegacyVentas({ q, page, limit, vendedor }) {
  const { data } = await api.get("/upnify-legacy/ventas", { params: { q, page, limit, vendedor } });
  return data;
}

export async function fetchLegacyCompartidos({ q, page, limit, tkUsuario }) {
  const { data } = await api.get("/upnify-legacy/compartidos", { params: { q, page, limit, tk_usuario: tkUsuario } });
  return data;
}

// Lista de vendedores para el selector de filtro (solo admin, ver backend).
export async function fetchLegacyVendedores() {
  const { data } = await api.get("/upnify-legacy/vendedores");
  return data;
}

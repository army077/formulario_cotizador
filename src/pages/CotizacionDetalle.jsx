import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import {
  apiGetCotizacionDetalle,
  apiGetBoletinRevisiones,
  apiGetSolicitudCancelacion,
  apiEjecutarCancelacionBoletin,
} from "../lib/api";
import { STATUS_MAP, StatusBadge, fmtDate, fmtMXN, SolicitudCancelacionBadge } from "../lib/cotizacionFormat";
import { useAuth } from "../auth/AuthProvider";
import SolicitarCancelacionModal from "../components/SolicitarCancelacionModal";

export default function CotizacionDetalle() {
  const { folio } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ultimaRevision, setUltimaRevision] = useState(null);
  const [solicitudCancelacion, setSolicitudCancelacion] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setData(null);
    setError(null);
    apiGetCotizacionDetalle(folio)
      .then(setData)
      .catch(() => setError("No se pudo cargar el detalle de esta cotización."))
      .finally(() => setLoading(false));
  }, [folio]);

  // Si este folio tiene un boletín emitido, mostrar la última revisión (R0, R1, R2…).
  useEffect(() => {
    setUltimaRevision(null);
    apiGetBoletinRevisiones(folio)
      .then((d) => {
        const revisiones = d?.revisiones ?? [];
        setUltimaRevision(revisiones[revisiones.length - 1] ?? null);
      })
      .catch(() => setUltimaRevision(null));
  }, [folio]);

  // Un folio es "boletín" cuando ya tiene revisiones registradas (la cotización se queda
  // en FirmaPedido; el boletín vive como registro aparte en la tabla boletines).
  const esBoletin = !!ultimaRevision;

  // Si es boletín, revisar si ya hay una solicitud de cancelación en curso.
  useEffect(() => {
    if (!esBoletin) {
      setSolicitudCancelacion(null);
      return;
    }
    apiGetSolicitudCancelacion(folio)
      .then(setSolicitudCancelacion)
      .catch(() => setSolicitudCancelacion(null));
  }, [folio, esBoletin]);

  const ejecutarCancelacion = async () => {
    setCancelando(true);
    setCancelError(null);
    try {
      await apiEjecutarCancelacionBoletin(folio, {
        comentario: solicitudCancelacion?.motivo,
        usuario_email: user?.email,
      });
      setSolicitudCancelacion((prev) => (prev ? { ...prev, status: "Ejecutada" } : prev));
      setData((prev) => (prev ? { ...prev, status: "Cancelada" } : prev));
    } catch {
      setCancelError("No se pudo cancelar el boletín");
    } finally {
      setCancelando(false);
    }
  };

  const equipos    = data?.items?.filter((i) => i.tipo?.toUpperCase() === "MAQUINA") ?? [];
  const accesorios = data?.items?.filter((i) => i.tipo?.toUpperCase() === "ACCESORIO") ?? [];

  return (
    <div className="min-h-full bg-slate-50">
      <main className="max-w-3xl mx-auto w-full px-4 py-8">
        {/* Page header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate("/cotizaciones")}
            className="flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft size={16} /> Mis cotizaciones
          </button>
        </div>

        <div className="bg-[#231F20] text-white rounded-2xl px-6 py-5 mb-6 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] font-bold mb-0.5">Cotización</p>
            <h1 className="text-xl font-black flex items-center gap-2">
              Folio {folio}
              {ultimaRevision && (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                  R{ultimaRevision.revision}
                </span>
              )}
            </h1>
          </div>
          {data && <StatusBadge status={data.status} />}
        </div>

        {/* Skeleton */}
        {loading && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {/* Fecha + link */}
            <div className="flex flex-wrap items-center gap-3 bg-white rounded-2xl border border-gray-200 px-4 py-3">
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

            {/* Cancelación de boletín: solicitud del vendedor + autorización del coordinador */}
            {esBoletin && (
              <section className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Cancelación de boletín
                  </p>
                  {solicitudCancelacion && (
                    <SolicitudCancelacionBadge status={solicitudCancelacion.status} />
                  )}
                </div>

                {!solicitudCancelacion && (
                  <>
                    <p className="text-sm text-gray-500 mb-3">
                      Si este boletín ya no procede, solicita su cancelación al coordinador.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-black hover:bg-red-50 transition-colors"
                    >
                      Solicitar cancelación
                    </button>
                  </>
                )}

                {solicitudCancelacion?.status === "Pendiente" && (
                  <p className="text-sm text-gray-600">
                    Solicitud enviada el {fmtDate(solicitudCancelacion.created_at)}. Esperando
                    autorización del coordinador.
                  </p>
                )}

                {solicitudCancelacion?.status === "Rechazada" && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      {solicitudCancelacion.resuelto_comentario || "El coordinador rechazó la solicitud."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-black hover:bg-red-50 transition-colors"
                    >
                      Solicitar de nuevo
                    </button>
                  </div>
                )}

                {solicitudCancelacion?.status === "Aprobada" && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">
                      El coordinador autorizó la cancelación. Al confirmar, se notificará a
                      Planner y Compras.
                    </p>
                    {cancelError && <p className="text-xs text-red-600">{cancelError}</p>}
                    <button
                      type="button"
                      onClick={ejecutarCancelacion}
                      disabled={cancelando}
                      className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-black hover:bg-red-700 transition-colors disabled:opacity-60"
                    >
                      {cancelando ? "Cancelando…" : "Cancelar boletín"}
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Última revisión del boletín (motivo del cambio) */}
            {ultimaRevision && (
              <section className="bg-purple-50 border border-purple-100 rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-purple-400">
                    Última revisión · R{ultimaRevision.revision}
                  </p>
                  <span className="text-[11px] text-purple-400 shrink-0">
                    {fmtDate(ultimaRevision.created_at)}
                  </span>
                </div>
                <p className="text-sm font-bold text-purple-900">
                  {STATUS_MAP[ultimaRevision.status]?.label ?? ultimaRevision.status}
                </p>
                {ultimaRevision.comentario && (
                  <p className="text-sm text-purple-700 mt-1">{ultimaRevision.comentario}</p>
                )}
                {ultimaRevision.usuario_email && (
                  <p className="text-[11px] text-purple-400 mt-2">{ultimaRevision.usuario_email}</p>
                )}
              </section>
            )}

            {/* Cliente */}
            <section className="bg-white rounded-2xl border border-gray-200 p-5">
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
              <section className="bg-white rounded-2xl border border-gray-200 p-5">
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
              <section className="bg-white rounded-2xl border border-gray-200 p-5">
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
              <section className="bg-white rounded-2xl border border-gray-200 p-5">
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
              <section className="bg-white rounded-2xl border border-gray-200 p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                  Historial ({data.historial.length})
                </p>
                <div className="relative pl-4">
                  <div className="absolute left-1.5 top-1 bottom-1 w-px bg-gray-200" />
                  <div className="space-y-4">
                    {data.historial.map((h, i) => (
                      <div key={i} className="relative">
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
      </main>

      {showCancelModal && (
        <SolicitarCancelacionModal
          folio={folio}
          usuarioEmail={user?.email}
          onClose={() => setShowCancelModal(false)}
          onSolicitada={setSolicitudCancelacion}
        />
      )}
    </div>
  );
}

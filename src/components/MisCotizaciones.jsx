import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_BASE = "https://desarrollotecnologicoar.com/api19";

// Funciones auxiliares (se mantienen igual para lógica)
function buildSheetUrl(cot) {
  if (cot?.url_sheet) return cot.url_sheet;
  if (cot?.sheet_id) return `https://docs.google.com/spreadsheets/d/${cot.sheet_id}/edit`;
  return null;
}

function pickMachine(cot) {
  const items = Array.isArray(cot?.items) ? cot.items : [];
  return items.find((x) => String(x.tipo || "").toUpperCase() === "MAQUINA") || null;
}

function initials(name = "") {
  const s = String(name).trim();
  if (!s) return "U";
  const parts = s.split(/\s+/).slice(0, 2);
  return parts.map(p => p[0]?.toUpperCase() || "").join("") || "U";
}

export default function MisCotizaciones() {
  const { folios } = useParams();
  const foliosArr = useMemo(
    () => (folios || "").split("@").map((x) => x.trim()).filter(Boolean),
    [folios]
  );

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function run() {
      setLoading(true);
      setError("");
      try {
        const results = await Promise.all(
          foliosArr.map(async (f) => {
            try {
              const res = await fetch(`${API_BASE}/cotizaciones/${encodeURIComponent(f)}`);
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const cot = await res.json();
              return { folio: f, ok: true, cotizacion: cot };
            } catch (e) {
              return { folio: f, ok: false, error: String(e.message || e) };
            }
          })
        );
        if (!alive) return;
        setData(results);
      } catch (e) {
        if (!alive) return;
        setError(String(e.message || e));
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }
    if (foliosArr.length) run();
    else setLoading(false);
    return () => { alive = false; };
  }, [foliosArr]);

  return (
    <div className="min-h-screen bg-[#F6F6F6] font-sans antialiased text-[#000000]">
      {/* Header Estilo Uber */}
      <header className="bg-white border-b border-[#EEEEEE] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mis viajes / Cotizaciones</h1>
            <p className="text-sm text-[#5E5E5E]">Gestión de equipos industriales</p>
          </div>
          <Link to="/" className="bg-[#EEEEEE] hover:bg-[#E2E2E2] px-4 py-2 rounded-full text-sm font-medium transition">
            Salir
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {loading && (
          <div className="flex items-center gap-3 p-6 bg-white rounded-lg shadow-sm">
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            <span className="font-medium">Buscando registros...</span>
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 p-6 rounded-lg text-red-600 font-medium">
            Error: {error}
          </div>
        )}

        <div className="space-y-4">
          {!loading && data.map((r) => {
            if (!r.ok) return (
              <div key={r.folio} className="bg-white p-6 rounded-lg border border-red-100 flex justify-between items-center">
                <span className="font-bold">Folio {r.folio}</span>
                <span className="text-sm text-red-500">No encontrado</span>
              </div>
            );

            const cot = r.cotizacion;
            const sheetUrl = buildSheetUrl(cot);
            const machine = pickMachine(cot);
            const contactName = (cot?.empresa || cot?.contacto_nombre || "Cliente General");

            return (
              <div 
                key={r.folio} 
                className="bg-white rounded-xl border border-[#EEEEEE] overflow-hidden hover:shadow-md transition-shadow cursor-default"
              >
                <div className="p-6">
                  {/* Fila Superior: Folio y Avatar */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 bg-black text-white flex items-center justify-center text-xl font-bold rounded-full">
                        {initials(contactName)}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold leading-tight">Folio #{cot.folio}</h2>
                        <p className="text-[#5E5E5E] text-sm">{contactName}</p>
                      </div>
                    </div>
                    <span className="bg-[#EFFFF4] text-[#0E8345] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      Completado
                    </span>
                  </div>

                  <hr className="border-[#EEEEEE] mb-6" />

                  {/* Fila Media: Detalles de Máquina */}
                  <div className="flex items-start gap-4 mb-8">
                    <div className="mt-1">
                      {/* Icono de ubicación/punto estilo Uber */}
                      <div className="w-2 h-2 bg-black rounded-full mb-1"></div>
                      <div className="w-0.5 h-8 bg-[#EEEEEE] mx-auto"></div>
                      <div className="w-2 h-2 border border-black rounded-sm"></div>
                    </div>
                    <div className="flex-1">
                      <div className="mb-4">
                        <p className="text-xs text-[#5E5E5E] font-medium uppercase tracking-tight">Datos del cliente</p>
                        <p className="text-base font-normal">{cot.contacto_nombre || "Dirección de contacto registrada"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5E5E5E] font-medium uppercase tracking-tight">Máquina cotizada</p>
                        <p className="text-lg font-bold">{machine?.codigo || "Sin equipo específico"}</p>
                        <p className="text-sm text-[#5E5E5E] italic line-clamp-1">{machine?.descripcion || "Detalles en el documento"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Fila Inferior: Botón de Acción */}
                  {sheetUrl ? (
                    <a
                      href={sheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between w-full bg-black text-white px-6 py-4 rounded-lg font-bold hover:bg-[#222222] transition"
                    >
                      <span>Ver Detalles de la cotización</span>
                      <span className="text-xl">→</span>
                    </a>
                  ) : (
                    <div className="w-full bg-[#EEEEEE] text-[#5E5E5E] px-6 py-4 rounded-lg text-center font-medium">
                      Documento no disponible
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
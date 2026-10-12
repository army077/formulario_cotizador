import React, { useState } from "react";

const opts = (s) => s.split("|");

export const ORIGEN_OPTIONS = opts(
  "Alianza|Aniversario CDMX|Aniversario MTY|Apertura SLP|Buen Fin|Buscador (Web)|Cambaceo|Convencion Mueblera AFAMJAL|Desconocido|Expo Emprendedor|Expo Manufactura|Expo MAQ|Expo Publicidad MTY|Facebook|FESPA (Expo)|Foros|Grupo de Facebook|Instagram|Intermoda|Llamada|MEM Industrial (Expo)|OpenHouse Creativo CDMX|OpenHouse GDL|OpenHouse MTY|OpenHouse Ocotlán|OpenHouse SLP|Pesca (WEB o en persona)|Recomendación|Recomienda y Gana|Revista|Sucursal 8 de Julio|Sucursal CDMX|Sucursal Monterrey|Sucursal Ocotlán|TECMA (expo)|Tecnomueble (Expo)|TikTok|Youtube|Fabtech (Expo)"
);

export const CANAL_OPTIONS = opts(
  "Recomendacion|MEM Industrial (Expo)|OpenHouse GDL|Grupo de Facebook|Pesca (WEB o en persona)|FESPA (Expo)|Youtube|Expo MAQ|Fabtech (Expo)|Cambaceo|Desconocido|Foros|TECMA (expo)|Tecnomueble (Expo)|Facebook|Sucursal Luis Molina|Buscador (Web)|Instagram|Leads Meta|Llamada|Otro|Presencial|Página web|Soporte técnico|TikTok|WhatsApp|e-mail"
);

export const FASE_OPTIONS = opts(
  "Lead Nuevo|Sin Interes Activo|Reactivacion Marketing|Necesidad Detectada|Propuesta de Valor|Visita y/o Demo|Cotización Recibida|Sin Interés Activo"
);

const FIELDS = [
  ["leadsource", "Origen", ORIGEN_OPTIONS],
  ["cf_1206", "Canal", CANAL_OPTIONS],
  ["cf_1208", "Fase", FASE_OPTIONS],
];

/* Modal para capturar origen/canal/fase de un contacto nuevo antes de registrarlo en DataCRM. */
export default function OrigenCrmModal({ onConfirm, onCancel }) {
  const [vals, setVals] = useState({ leadsource: "", cf_1206: "", cf_1208: "" });
  const ok = FIELDS.every(([k]) => vals[k]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
        <div>
          <h2 className="text-base font-black text-gray-900">Contacto nuevo</h2>
          <p className="text-xs text-gray-500">
            Este prospecto no existe en DataCRM. Indica su origen, canal y fase para registrarlo.
          </p>
        </div>
        {FIELDS.map(([key, label, options]) => (
          <label key={key} className="block text-xs font-bold text-gray-700">
            {label}
            <select
              value={vals[key]}
              onChange={(e) => setVals((p) => ({ ...p, [key]: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal"
            >
              <option value="">Seleccione una opción</option>
              {options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </label>
        ))}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-bold text-gray-600">
            Cancelar
          </button>
          <button
            type="button"
            disabled={!ok}
            onClick={() => onConfirm(vals)}
            className="rounded-lg bg-[#ED1C24] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
}

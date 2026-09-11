import { MEXICO_GRID } from "../lib/mexicoGrid";
import { fmtMXN } from "../lib/cotizacionFormat";

// Cartograma de tiles (no geográfico) coloreado por intensidad de venta.
// Clic en un estado lo agrega/quita del filtro (multi-select), como en la
// gráfica de máquinas.
export default function MexicoTileMap({ porEstado, seleccionados, onToggle, otro }) {
  const datosPorCodigo = new Map((porEstado || []).map((e) => [e.code, e]));
  const max = Math.max(1, ...(porEstado || []).map((e) => Number(e.total_ventas)));
  const cols = Math.max(...MEXICO_GRID.map((s) => s.col)) + 1;
  const rows = Math.max(...MEXICO_GRID.map((s) => s.row)) + 1;
  const tieneOtro = !!otro && (Number(otro.total_ventas) > 0 || Number(otro.num_boletines) > 0);
  const totalRows = rows + (tieneOtro ? 1 : 0);
  const otroActivo = (seleccionados || []).includes("OTRO");

  return (
    <div>
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${totalRows}, 34px)`,
        }}
      >
        {MEXICO_GRID.map((s) => {
          const datos = datosPorCodigo.get(s.code);
          const total = Number(datos?.total_ventas || 0);
          const intensidad = total > 0 ? 0.15 + 0.85 * (total / max) : 0;
          const activo = (seleccionados || []).includes(s.code);
          return (
            <button
              key={s.code}
              type="button"
              title={`${s.nombre}${datos ? ` · ${fmtMXN(total)} · ${datos.num_boletines} boletines` : " · sin ventas"}`}
              onClick={() => datos && onToggle(s.code)}
              disabled={!datos}
              style={{
                gridColumn: s.col + 1,
                gridRow: s.row + 1,
                backgroundColor: datos ? `rgba(16, 185, 129, ${intensidad})` : "#f3f4f6",
              }}
              className={`rounded-md text-[9px] font-bold flex items-center justify-center transition-transform ${
                datos ? "text-emerald-950 hover:scale-110 cursor-pointer" : "text-gray-300 cursor-default"
              } ${activo ? "ring-2 ring-gray-900 scale-110 z-10" : ""}`}
            >
              {s.code}
            </button>
          );
        })}
        {tieneOtro && (
          <button
            type="button"
            title={`Otro / Internacional (fuera del catálogo de estados de México) · ${fmtMXN(Number(otro.total_ventas))} · ${otro.num_boletines} boletines`}
            onClick={() => onToggle("OTRO")}
            style={{ gridColumn: cols, gridRow: totalRows }}
            className={`rounded-md text-[8px] font-bold flex items-center justify-center transition-transform bg-gray-700 text-white hover:scale-110 cursor-pointer ${
              otroActivo ? "ring-2 ring-gray-900 scale-110 z-10" : ""
            }`}
          >
            OTRO
          </button>
        )}
      </div>
      <p className="text-[11px] text-gray-400 mt-2">
        Mapa esquemático (cartograma), no a escala geográfica. Pasa el cursor para ver montos, haz clic para filtrar (varios a la vez).
        {tieneOtro && " \"OTRO\" agrupa ventas fuera del catálogo de estados de México (EUA, Centroamérica, etc.)."}
      </p>
    </div>

  );
}

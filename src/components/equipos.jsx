import React, { useEffect, useState } from "react";
import { Check } from "./ui";
import { apiGetCatalogoEquipos } from "../lib/api";

export default function Equipos({ formData, handleToggleEquipo }) {
  const [equiposAsia, setEquiposAsia] = useState([]);
  const [equiposBlade, setEquiposBlade] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function cargarCatalogo() {
      try {
        setLoading(true);
        setError("");

        const data = await apiGetCatalogoEquipos();

        if (!mounted) return;

        setEquiposAsia(Array.isArray(data.asia) ? data.asia : []);
        setEquiposBlade(Array.isArray(data.blade) ? data.blade : []);
      } catch (err) {
        console.error("Error cargando catálogo de equipos:", err);
        if (mounted) {
          setError("No se pudo cargar el catálogo de equipos");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    cargarCatalogo();

    return () => {
      mounted = false;
    };
  }, []);

  const renderGrupo = (titulo, color, equipos, key) => (
    <section>
      <h3 className={`font-black text-lg mb-4 ${color}`}>{titulo}</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {equipos.map((e) => {
          const selected = formData[key].includes(e);

          return (
            <button
              key={e}
              type="button"
              onClick={() => handleToggleEquipo(e, key)}
              className={`flex justify-between items-center px-4 py-4 rounded-xl text-xs font-bold border-2 transition ${
                selected
                  ? "bg-gray-100 border-gray-900 text-gray-900"
                  : "bg-white border-gray-100 text-gray-500"
              }`}
            >
              <span className="text-left">{e}</span>

              {selected && (
                <span className="w-4 h-4 bg-gray-900 rounded-full flex items-center justify-center shrink-0">
                  <Check />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="space-y-10 animate-in fade-in slide-in-from-right-4">
        <div className="text-sm text-gray-500 font-semibold">
          Cargando catálogo de equipos...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-10 animate-in fade-in slide-in-from-right-4">
        <div className="text-sm text-red-600 font-semibold">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-right-4">
      {renderGrupo("Equipos Asia Robótica", "text-[#ED1C24]", equiposAsia, "equiposAsia")}
      {renderGrupo("Equipos Blade", "text-gray-800", equiposBlade, "equiposBlade")}
    </div>
  );
}
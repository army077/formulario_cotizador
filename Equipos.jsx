import React from "react";

const EQUIPOS_ASIA = ["Laser CNC", "Router CNC", "Plasma"];
const EQUIPOS_BLADE = ["Blade Mini", "Blade Pro"];

export default function Equipos({ formData, setFormData, next, back }) {
  const toggle = (equipo, key) => {
    const arr = formData[key];
    setFormData({
      ...formData,
      [key]: arr.includes(equipo)
        ? arr.filter(e => e !== equipo)
        : [...arr, equipo]
    });
  };

  return (
    <div className="p-10 space-y-8">
      <h2 className="text-2xl font-black">Equipos</h2>

      <div>
        <h3 className="font-bold mb-2">Asia Robótica</h3>
        <div className="grid grid-cols-2 gap-3">
          {EQUIPOS_ASIA.map(e => (
            <button
              key={e}
              onClick={() => toggle(e, "equiposAsia")}
              className={`p-3 border rounded-xl ${
                formData.equiposAsia.includes(e) && "bg-red-100 border-red-600"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold mb-2">Blade</h3>
        <div className="grid grid-cols-2 gap-3">
          {EQUIPOS_BLADE.map(e => (
            <button
              key={e}
              onClick={() => toggle(e, "equiposBlade")}
              className={`p-3 border rounded-xl ${
                formData.equiposBlade.includes(e) && "bg-gray-200"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={back}>Atrás</button>
        <button onClick={next} className="bg-red-600 text-white px-6 py-3 rounded-xl">
          Continuar
        </button>
      </div>
    </div>
  );
}

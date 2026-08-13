import React from "react";

const ORIGENES = ["WhatsApp", "Facebook", "Google", "Referencia", "Otro"];

export default function Origen({ formData, setFormData, next, back }) {
  return (
    <div className="p-10 space-y-6">
      <h2 className="text-2xl font-black">Origen del prospecto</h2>

      <div className="grid grid-cols-2 gap-4">
        {ORIGENES.map(o => (
          <button
            key={o}
            onClick={() => setFormData({ ...formData, origen: o })}
            className={`p-4 rounded-xl border font-bold ${
              formData.origen === o
                ? "bg-red-600 text-white"
                : "bg-white"
            }`}
          >
            {o}
          </button>
        ))}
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

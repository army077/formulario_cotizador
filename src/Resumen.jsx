import React from "react";

export default function Resumen({ formData, back, onFinish }) {
  return (
    <div className="p-10 space-y-6">
      <h2 className="text-2xl font-black">Resumen</h2>

      <div className="bg-gray-50 p-6 rounded-xl space-y-2">
        <p><b>Nombre:</b> {formData.nombre} {formData.apellido}</p>
        <p><b>Correo:</b> {formData.correo}</p>
        <p><b>Teléfono:</b> {formData.telefono}</p>
        <p><b>Equipos:</b></p>
        <ul className="list-disc ml-6">
          {[...formData.equiposAsia, ...formData.equiposBlade].map(e => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>

      <div className="flex justify-between">
        <button onClick={back}>Atrás</button>
        <button
          onClick={onFinish}
          className="bg-black text-white px-8 py-4 rounded-xl font-black"
        >
          Finalizar
        </button>
      </div>
    </div>
  );
}

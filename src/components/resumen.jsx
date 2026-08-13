import React from "react";

export default function Resumen({ formData }) {
  return (
    <div className="animate-in fade-in zoom-in-95 duration-500">
      <h2 className="text-2xl font-extrabold mb-6">Confirmar Cotización</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-50 p-6 rounded-2xl">
          <p className="font-bold">{formData.nombre} {formData.apellido}</p>
          <p className="text-xs">{formData.correo}</p>
          <p className="text-xs">{formData.telefono}</p>
        </div>

        <div className="bg-gray-50 p-6 rounded-2xl max-h-48 overflow-y-auto">
          {[...formData.equiposAsia, ...formData.equiposBlade].map(e => (
            <div key={e} className="text-xs font-bold bg-white p-2 rounded-lg mb-2">
              {e}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

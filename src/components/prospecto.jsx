import React from "react";
import { Sparkles } from "./ui";
import PhoneInput from "./PhoneInput";

export default function Prospecto({
  formData,
  handleChange,
  crmUrl,
  setCrmUrl,
  handleCrmImport,
  isImporting
}) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10 p-6 bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-200 rounded-2xl">
        <div className="flex items-center gap-2 mb-4 text-gray-700">
          <Sparkles />
          <h3 className="text-sm font-black uppercase tracking-widest">
            Importación Rápida DataCRM
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Pega la URL del contacto en DataCRM aquí..."
            value={crmUrl}
            onChange={(e) => setCrmUrl(e.target.value)}
            className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium"
          />
          <button
            type="button"
            onClick={handleCrmImport}
            disabled={isImporting || !crmUrl}
            className={`px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest ${
              isImporting
                ? "bg-gray-100 text-gray-400"
                : "bg-[#231F20] text-white hover:bg-black"
            }`}
          >
            {isImporting ? "Procesando..." : "Vincular"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          ["nombre", "Nombre", "text"],
          ["apellido", "Apellido", "text"],
          ["correo", "Correo Electrónico", "email"]
        ].map(([name, label, type]) => (
          <div key={name} className="space-y-1">
            <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">
              {label}
            </label>
            <input
              required
              type={type}
              name={name}
              value={formData[name]}
              onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 font-medium"
            />
          </div>
        ))}

        <PhoneInput
          value={formData.telefono}
          countryIso={formData.paisTelefono}
          onChangeValue={handleChange}
          onChangeCountry={handleChange}
          required
        />
      </div>
    </div>
  );
}

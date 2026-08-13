import React from "react";

export default function Prospecto({ formData, setFormData, next }) {
  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="p-10 space-y-6">
      <h2 className="text-2xl font-black">Datos del prospecto</h2>

      <input
        name="correo"
        placeholder="Correo"
        value={formData.correo}
        onChange={handleChange}
        className="w-full p-4 border rounded-xl"
      />

      <input
        name="nombre"
        placeholder="Nombre"
        value={formData.nombre}
        onChange={handleChange}
        className="w-full p-4 border rounded-xl"
      />

      <input
        name="apellido"
        placeholder="Apellido"
        value={formData.apellido}
        onChange={handleChange}
        className="w-full p-4 border rounded-xl"
      />

      <input
        name="telefono"
        placeholder="Teléfono"
        value={formData.telefono}
        onChange={handleChange}
        className="w-full p-4 border rounded-xl"
      />

      <button
        onClick={next}
        className="bg-red-600 text-white px-8 py-4 rounded-xl font-black"
      >
        Continuar
      </button>
    </div>
  );
}

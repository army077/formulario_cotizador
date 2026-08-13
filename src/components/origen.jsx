import React from "react";
import { ORIGENES } from "../types";

export default function Origen({ formData, setFormData }) {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <h2 className="text-2xl font-extrabold mb-6">¿Cómo nos encontraste?</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {ORIGENES.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => setFormData((p) => ({ ...p, origen: o }))}
            className={`px-4 py-3 rounded-xl text-xs font-bold border-2 ${
              formData.origen === o
                ? "bg-gray-900 border-gray-900 text-white"
                : "bg-white border-gray-100 text-gray-600"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { apiSolicitarCancelacionBoletin } from "../lib/api";
import { MOTIVOS_CANCELACION_BOLETIN } from "../lib/cotizacionFormat";

export default function SolicitarCancelacionModal({ folio, usuarioEmail, onClose, onSolicitada }) {
  const [motivo, setMotivo] = useState(MOTIVOS_CANCELACION_BOLETIN[0]);
  const [comentario, setComentario] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const requiereComentario = motivo === "Otro";

  const enviar = async () => {
    if (requiereComentario && !comentario.trim()) {
      setError("Describe el motivo de la cancelación");
      return;
    }
    if (!confirmado) {
      setError("Confirma que entiendes las implicaciones de esta solicitud");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const solicitud = await apiSolicitarCancelacionBoletin(folio, {
        motivo,
        comentario: comentario.trim() || null,
        usuario_email: usuarioEmail,
      });
      onSolicitada(solicitud);
      onClose();
    } catch {
      setError("No se pudo enviar la solicitud de cancelación");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-gray-900">Solicitar cancelación de boletín {folio}</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-900 text-xl leading-none">×</button>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          Esta solicitud se enviará al coordinador para su autorización. El boletín no se
          cancelará hasta que la solicitud sea aprobada.
        </p>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold text-gray-700 mb-2">Motivo de la cancelación</p>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ED1C24]/30"
            >
              {MOTIVOS_CANCELACION_BOLETIN.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-bold text-gray-700 mb-2">
              Comentario {requiereComentario ? "(obligatorio)" : "(opcional)"}
            </p>
            <textarea
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#ED1C24]/30"
              placeholder="Detalles adicionales sobre la cancelación"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-gray-600">
            <input
              type="checkbox"
              checked={confirmado}
              onChange={(e) => setConfirmado(e.target.checked)}
              className="mt-0.5"
            />
            Entiendo que esta acción notificará al coordinador, al planner y a compras si el
            boletín ya tiene una requisición o compra en proceso.
          </label>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="button"
            onClick={enviar}
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-black hover:bg-[#d4171e] transition-colors disabled:opacity-60"
          >
            {saving ? "Enviando…" : "Enviar solicitud"}
          </button>
        </div>
      </div>
    </div>
  );
}

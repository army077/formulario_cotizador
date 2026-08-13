import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  PlusCircle,
  Pencil,
  Trash2,
  X,
  Check,
  ChevronUp,
  ChevronDown,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import {
  apiGetCatalogoEquiposAdmin,
  apiCreateEquipo,
  apiUpdateEquipo,
  apiDeleteEquipo,
} from "../lib/api";

/* ─── Helpers ──────────────────────────────────────────────── */
const MARCAS = ["asia", "blade"];

const EMPTY_FORM = {
  marca: "asia",
  nombre: "",
  activo: true,
  orden: 0,
  correo_autorizado: "",
};

/* ─── Modal ─────────────────────────────────────────────────── */
function EquipoModal({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isEdit = !!initial?.id;

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        marca: form.marca,
        nombre: form.nombre.trim(),
        activo: form.activo,
        orden: Number(form.orden) || 0,
        correo_autorizado: form.correo_autorizado?.trim() || null,
      };

      if (isEdit) {
        await apiUpdateEquipo(initial.id, payload);
      } else {
        await apiCreateEquipo(payload);
      }
      onSaved();
    } catch (err) {
      setError(
        err?.response?.data?.error ?? "Error guardando equipo"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? "Editar equipo" : "Nuevo equipo"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Marca */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Marca
            </label>
            <select
              value={form.marca}
              onChange={(e) => set("marca", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
            >
              {MARCAS.map((m) => (
                <option key={m} value={m}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Nombre */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nombre del equipo
            </label>
            <input
              required
              type="text"
              value={form.nombre}
              onChange={(e) => set("nombre", e.target.value)}
              placeholder="Ej. AR-1325 CO2 150W"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          {/* Orden */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Orden
            </label>
            <input
              type="number"
              value={form.orden}
              min={0}
              onChange={(e) => set("orden", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          {/* Correo autorizado */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Correo autorizado{" "}
              <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              type="email"
              value={form.correo_autorizado ?? ""}
              onChange={(e) => set("correo_autorizado", e.target.value)}
              placeholder="vendedor@empresa.com"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          {/* Activo */}
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <div
              onClick={() => set("activo", !form.activo)}
              className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
                form.activo ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
                  form.activo ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </div>
            <span className="text-sm text-gray-700">
              {form.activo ? "Activo" : "Inactivo"}
            </span>
          </label>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-gray-900 text-white text-sm font-medium py-2 rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear equipo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Delete confirm ─────────────────────────────────────────── */
function DeleteConfirm({ equipo, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handle = async () => {
    setLoading(true);
    try {
      await apiDeleteEquipo(equipo.id);
      onDeleted();
    } catch (err) {
      setError(err?.response?.data?.error ?? "Error al eliminar");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
            <Trash2 size={18} className="text-red-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-900">
            Eliminar equipo
          </h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          ¿Confirmas eliminar{" "}
          <span className="font-semibold text-gray-900">
            {equipo.marca.toUpperCase()} — {equipo.nombre}
          </span>
          ? Esta acción no se puede deshacer.
        </p>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mb-3">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handle}
            disabled={loading}
            className="flex-1 bg-red-600 text-white text-sm font-medium py-2 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Eliminando…" : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Marca badge ────────────────────────────────────────────── */
function MarcaBadge({ marca }) {
  const colors = {
    asia: "bg-blue-50 text-blue-700 border-blue-100",
    blade: "bg-orange-50 text-orange-700 border-orange-100",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-semibold border ${
        colors[marca] ?? "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {marca.charAt(0).toUpperCase() + marca.slice(1)}
    </span>
  );
}

/* ─── Sort button ────────────────────────────────────────────── */
function SortBtn({ col, sortKey, dir, onSort }) {
  const active = sortKey === col;
  return (
    <button
      onClick={() => onSort(col)}
      className="flex items-center gap-1 group"
    >
      {col === "marca"
        ? "Marca"
        : col === "nombre"
        ? "Nombre"
        : col === "orden"
        ? "Orden"
        : col}
      <span className={`transition-opacity ${active ? "opacity-100" : "opacity-0 group-hover:opacity-40"}`}>
        {active && dir === "asc" ? (
          <ChevronUp size={13} />
        ) : (
          <ChevronDown size={13} />
        )}
      </span>
    </button>
  );
}

/* ─── Main page ──────────────────────────────────────────────── */
export default function AdminCatalogo() {
  const { isAdmin, loading: authLoading } = useAuth();

  const [equipos, setEquipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modal, setModal] = useState(null); // null | { mode: "create" | "edit", equipo?: {} }
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [filterMarca, setFilterMarca] = useState("all");
  const [filterActivo, setFilterActivo] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ key: "marca", dir: "asc" });

  /* ── Redirect if not admin ── */
  if (!authLoading && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGetCatalogoEquiposAdmin();
      // The endpoint may return { ok, items } or a plain array
      setEquipos(Array.isArray(data) ? data : data.items ?? []);
    } catch (err) {
      setError(
        err?.response?.data?.error ?? "No se pudo cargar el catálogo de equipos"
      );
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const handleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  };

  const handleToggleActivo = async (equipo) => {
    try {
      await apiUpdateEquipo(equipo.id, { activo: !equipo.activo });
      load();
    } catch {
      /* ignore */
    }
  };

  /* ── Filter & sort ── */
  const visible = equipos
    .filter((e) => {
      if (filterMarca !== "all" && e.marca !== filterMarca) return false;
      if (filterActivo === "activo" && !e.activo) return false;
      if (filterActivo === "inactivo" && e.activo) return false;
      if (search && !e.nombre.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    })
    .sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      if (sort.key === "orden") return (a.orden - b.orden) * dir;
      return (a[sort.key] ?? "").localeCompare(b[sort.key] ?? "") * dir;
    });

  const onSaved = () => {
    setModal(null);
    load();
  };

  const onDeleted = () => {
    setDeleteTarget(null);
    load();
  };

  /* ── Loading skeleton ── */
  if (authLoading || (loading && equipos.length === 0)) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <>
      {/* ── Modals ── */}
      {modal?.mode === "create" && (
        <EquipoModal onClose={() => setModal(null)} onSaved={onSaved} />
      )}
      {modal?.mode === "edit" && (
        <EquipoModal
          initial={modal.equipo}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          equipo={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={onDeleted}
        />
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldAlert size={18} className="text-gray-400" />
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Administrador
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              Catálogo de equipos
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {equipos.length} equipo{equipos.length !== 1 ? "s" : ""} registrado
              {equipos.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => setModal({ mode: "create" })}
            className="flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-gray-700 transition-colors shadow-sm"
          >
            <PlusCircle size={16} />
            Nuevo equipo
          </button>
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre…"
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          <select
            value={filterMarca}
            onChange={(e) => setFilterMarca(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            <option value="all">Todas las marcas</option>
            {MARCAS.map((m) => (
              <option key={m} value={m}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={filterActivo}
            onChange={(e) => setFilterActivo(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            <option value="all">Todos</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ── Table ── */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <th className="text-left px-4 py-3">
                    <SortBtn col="marca" sortKey={sort.key} dir={sort.dir} onSort={handleSort} />
                  </th>
                  <th className="text-left px-4 py-3">
                    <SortBtn col="nombre" sortKey={sort.key} dir={sort.dir} onSort={handleSort} />
                  </th>
                  <th className="text-left px-4 py-3">
                    <SortBtn col="orden" sortKey={sort.key} dir={sort.dir} onSort={handleSort} />
                  </th>
                  <th className="text-left px-4 py-3">Correo autorizado</th>
                  <th className="text-center px-4 py-3">Activo</th>
                  <th className="text-right px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-gray-400 text-sm"
                    >
                      {loading ? "Cargando…" : "Sin resultados"}
                    </td>
                  </tr>
                ) : (
                  visible.map((eq) => (
                    <tr
                      key={eq.id}
                      className={`hover:bg-gray-50/60 transition-colors ${
                        !eq.activo ? "opacity-50" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <MarcaBadge marca={eq.marca} />
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {eq.nombre}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{eq.orden}</td>
                      <td className="px-4 py-3 text-gray-500 truncate max-w-[180px]">
                        {eq.correo_autorizado ?? (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleActivo(eq)}
                          title={eq.activo ? "Desactivar" : "Activar"}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-lg transition-colors ${
                            eq.activo
                              ? "bg-green-50 text-green-600 hover:bg-green-100"
                              : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                          }`}
                        >
                          <Check size={14} />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              setModal({ mode: "edit", equipo: eq })
                            }
                            title="Editar"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(eq)}
                            title="Eliminar"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer count */}
          {visible.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
              Mostrando {visible.length} de {equipos.length} equipos
            </div>
          )}
        </div>
      </div>
    </>
  );
}

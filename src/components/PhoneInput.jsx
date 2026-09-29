import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COUNTRIES, DEFAULT_COUNTRY_ISO, getCountry, getFullPrefix } from "../lib/countries";

/*
 * Input de teléfono con selector de país (lada) + validación de largo
 * por país. Entrega vía onChange el número completo en dígitos
 * (lada + número local, sin "+" ni espacios) listo para usarse como
 * link de WhatsApp (wa.me/<digitos>).
 */
export default function PhoneInput({
  value,
  countryIso,
  onChangeValue,
  onChangeCountry,
  name = "telefono",
  required = false
}) {
  const country = useMemo(() => getCountry(countryIso) || getCountry(DEFAULT_COUNTRY_ISO), [countryIso]);

  const localDigits = useMemo(() => {
    const digits = (value || "").replace(/\D/g, "");
    const fullPrefix = getFullPrefix(country);
    if (digits.startsWith(fullPrefix)) return digits.slice(fullPrefix.length);
    return digits.startsWith(country.dial) ? digits.slice(country.dial.length) : digits;
  }, [value, country]);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [panelPos, setPanelPos] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function onDocMouseDown(e) {
      if (rootRef.current?.contains(e.target)) return;
      if (panelRef.current?.contains(e.target)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  useEffect(() => {
    if (open) {
      setSearch("");
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) setPanelPos({ top: rect.bottom + 4, left: rect.left });
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]);

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.dial.includes(q.replace(/\D/g, ""))
    );
  }, [search]);

  const isComplete = localDigits.length === country.len;
  const showError = required && localDigits.length > 0 && !isComplete;

  const emit = (nextCountry, nextLocalDigits) => {
    const capped = nextLocalDigits.slice(0, nextCountry.len);
    onChangeValue({ target: { name, value: capped ? getFullPrefix(nextCountry) + capped : "" } });
  };

  const handleSelectCountry = (c) => {
    onChangeCountry({ target: { name: "paisTelefono", value: c.iso2 } });
    emit(c, localDigits);
    setOpen(false);
  };

  const handleNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "");
    emit(country, digits);
  };

  return (
    <div className="space-y-1" ref={rootRef}>
      <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">
        Número de teléfono {!required && "(opcional)"}
      </label>

      <div
        className={`flex rounded-xl border bg-gray-50 overflow-visible relative ${
          showError ? "border-red-400" : "border-gray-200 focus-within:border-[#ED1C24]"
        }`}
      >
        <button
          type="button"
          ref={triggerRef}
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 px-3 py-4 border-r border-gray-200 font-bold text-sm shrink-0"
        >
          <span>{country.flag}</span>
          <span>{country.iso2}</span>
          <span className="text-gray-500">+{country.dial}</span>
          <span className="text-gray-400 text-xs">▾</span>
        </button>

        <input
          type="tel"
          inputMode="numeric"
          placeholder="Número"
          value={localDigits}
          onChange={handleNumberChange}
          required={required}
          className="flex-1 min-w-0 bg-transparent px-4 py-4 font-medium outline-none"
        />

      </div>

      {open &&
        panelPos &&
        createPortal(
          <div
            ref={panelRef}
            style={{ position: "fixed", top: panelPos.top, left: panelPos.left }}
            className="z-50 w-72 max-h-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
          >
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar país..."
              className="w-full px-3 py-2.5 border-b border-gray-100 text-sm outline-none"
            />
            <div className="overflow-y-auto max-h-60">
              {filteredCountries.map((c) => (
                <button
                  key={c.iso2}
                  type="button"
                  onClick={() => handleSelectCountry(c)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-gray-50 ${
                    c.iso2 === country.iso2 ? "bg-gray-50 font-bold" : ""
                  }`}
                >
                  <span>{c.flag}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-gray-400">+{c.dial}</span>
                </button>
              ))}
              {!filteredCountries.length && (
                <p className="px-3 py-3 text-sm text-gray-400">Sin resultados</p>
              )}
            </div>
          </div>,
          document.body
        )}

      {showError && (
        <p className="text-[11px] text-red-500 font-medium">
          {country.name} debe tener {country.len} dígitos ({localDigits.length}/{country.len})
        </p>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const DAYS = ["L", "M", "M", "J", "V", "S", "D"];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year, month) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Monday = 0
}

function pad(n) {
  return String(n).padStart(2, "0");
}

/**
 * Date input que muestra dd/mm/aaaa (español-México) con calendario propio.
 * Internamente maneja y emite valores ISO yyyy-mm-dd para compatibilidad con la API.
 */
function DateInputMX({ value, onChange, min, placeholder = "dd/mm/aaaa", className = "" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const today = new Date();
  const parsed = value ? new Date(value + "T00:00:00") : null;
  const [viewYear, setViewYear] = useState(parsed?.getFullYear() || today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? today.getMonth());

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (value) {
      const d = new Date(value + "T00:00:00");
      if (!Number.isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  const toDisplay = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    if (!y || !m || !d) return iso;
    return `${d}/${m}/${y}`;
  };

  const handleSelect = (day) => {
    const iso = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
    if (min && iso < min) return;
    onChange(iso);
    setOpen(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);
  const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 border border-gray-200 rounded-lg text-sm px-2 py-1.5 bg-white hover:border-gray-300 transition"
      >
        <Calendar size={14} className="text-gray-400" />
        <span className={value ? "text-gray-700" : "text-gray-400"}>
          {value ? toDisplay(value) : placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-72 rounded-xl border border-gray-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={prevMonth} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
                <ChevronLeft size={16} />
              </button>
              <button type="button" onClick={nextMonth} className="rounded-lg p-1 text-gray-400 hover:bg-gray-100">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center">
            {DAYS.map((d, i) => (
              <span key={i} className="py-1 text-xs font-medium text-gray-400">{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 text-center">
            {Array.from({ length: firstDay }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const iso = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
              const isSelected = iso === value;
              const isToday = iso === todayISO;
              const isDisabled = min ? iso < min : false;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelect(day)}
                  className={`mx-auto my-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm transition
                    ${isDisabled
                      ? "text-gray-300 cursor-not-allowed"
                      : isSelected
                        ? "bg-blue-600 font-semibold text-white"
                        : isToday
                          ? "border border-blue-600 font-medium text-blue-600"
                          : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between border-t border-gray-200 pt-2">
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); }}
              className="text-xs text-gray-400 hover:text-rose-500"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => {
                if (min && todayISO < min) return;
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                onChange(todayISO);
                setOpen(false);
              }}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Hoy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateInputMX;

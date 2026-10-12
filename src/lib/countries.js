/* Países soportados en el selector de teléfono.
 * Orden: primero los mercados frecuentes (EUA, Centroamérica, México,
 * Colombia, Venezuela, Perú), después el resto para búsqueda.
 * `len`: cantidad de dígitos esperados del número local (sin lada).
 * `waExtra`: dígito(s) que DataCRM/WhatsApp Business insertan entre la
 * lada y el número local al guardar el contacto (solo México usa "1",
 * ej. mobile nativo 5213330261810 = 52 + 1 + 3330261810).
 */
export const COUNTRIES = [
  { iso2: "US", name: "Estados Unidos", dial: "1", flag: "🇺🇸", len: 10 },
  { iso2: "MX", name: "México", dial: "52", flag: "🇲🇽", len: 10, waExtra: "1" },
  { iso2: "GT", name: "Guatemala", dial: "502", flag: "🇬🇹", len: 8 },
  { iso2: "SV", name: "El Salvador", dial: "503", flag: "🇸🇻", len: 8 },
  { iso2: "HN", name: "Honduras", dial: "504", flag: "🇭🇳", len: 8 },
  { iso2: "NI", name: "Nicaragua", dial: "505", flag: "🇳🇮", len: 8 },
  { iso2: "CR", name: "Costa Rica", dial: "506", flag: "🇨🇷", len: 8 },
  { iso2: "PA", name: "Panamá", dial: "507", flag: "🇵🇦", len: 8 },
  { iso2: "CO", name: "Colombia", dial: "57", flag: "🇨🇴", len: 10 },
  { iso2: "VE", name: "Venezuela", dial: "58", flag: "🇻🇪", len: 10 },
  { iso2: "PE", name: "Perú", dial: "51", flag: "🇵🇪", len: 9 },
  { iso2: "DO", name: "Rep. Dominicana", dial: "1", flag: "🇩🇴", len: 10 },
  { iso2: "PR", name: "Puerto Rico", dial: "1", flag: "🇵🇷", len: 10 },
];

export const DEFAULT_COUNTRY_ISO = "MX";

export function getCountry(iso2) {
  return COUNTRIES.find((c) => c.iso2 === iso2) || COUNTRIES.find((c) => c.iso2 === DEFAULT_COUNTRY_ISO);
}

/* País (nombre tal como existe en la lista de DataCRM) deducido de la lada del teléfono. */
const CRM_COUNTRY_NAME = { PA: "Panama" };
const DO_AREA = ["809", "829", "849"];
const PR_AREA = ["787", "939"];
export function getCrmCountryFromPhone(rawPhone) {
  const digits = (rawPhone || "").replace(/\D/g, "");
  const c = guessCountryFromDigits(digits);
  if (!c) return "";
  let iso = c.iso2;
  if (c.dial === "1") {
    const area = digits.slice(1, 4);
    iso = DO_AREA.includes(area) ? "DO" : PR_AREA.includes(area) ? "PR" : "US";
  }
  if (iso === "PR") return "Estados Unidos";
  return CRM_COUNTRY_NAME[iso] || COUNTRIES.find((x) => x.iso2 === iso)?.name || "";
}

/* Prefijo completo (lada + dígito extra tipo WhatsApp) que antecede al número local. */
export function getFullPrefix(country) {
  return `${country.dial}${country.waExtra || ""}`;
}

/* Intenta deducir el país a partir de un número completo (lada + local). */
export function guessCountryFromDigits(digits) {
  if (!digits) return null;
  // Primero probar coincidencia exacta usando el prefijo completo (incluye waExtra)
  const exactFull = COUNTRIES.find(
    (c) => digits.startsWith(getFullPrefix(c)) && digits.length - getFullPrefix(c).length === c.len
  );
  if (exactFull) return exactFull;

  const candidates = COUNTRIES.filter((c) => digits.startsWith(c.dial));
  if (!candidates.length) return null;
  // Preferir el match cuyo largo local coincida exactamente
  const exact = candidates.find((c) => digits.length - c.dial.length === c.len);
  return exact || candidates.sort((a, b) => b.dial.length - a.dial.length)[0];
}

/* Normaliza un número "suelto" (p.ej. importado de un CRM viejo sin lada)
 * a formato completo lada+local. Si ya trae más dígitos que un número
 * local típico, se asume que ya incluye lada y se deja igual.
 */
export function normalizeLegacyPhone(raw) {
  const digits = (raw || "").replace(/\D/g, "");
  if (!digits) return { digits: "", iso2: DEFAULT_COUNTRY_ISO };
  const mx = getCountry("MX");
  if (digits.length === mx.len) {
    return { digits: getFullPrefix(mx) + digits, iso2: "MX" };
  }
  const guessed = guessCountryFromDigits(digits);
  return { digits, iso2: guessed ? guessed.iso2 : DEFAULT_COUNTRY_ISO };
}


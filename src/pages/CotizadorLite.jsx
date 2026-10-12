import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import Login from "../components/login";
import {
  apiGetCatalogoEquipos,
  apiCrearCotizacionesConItems,
  apiGuardarUrlSheet,
} from "../lib/api";
import { PhoneType, PersonType } from "../types";
import { getCrmCountryFromPhone } from "../lib/countries";
import OrigenCrmModal from "../components/OrigenCrmModal";

// URL del deployment (Web App) del script standalone "Scrip Cotizador Lite".
// TODO: reemplazar por la URL real una vez publicado el deployment.
const SCRIPT_URL_LITE =
  "https://script.google.com/macros/s/AKfycbw2z6gBERsC9ki7kriREpCY9A1LPfPVzvuU2u7tbXv-SHVPiJp1K6aJCz97XGH2gPz8/exec";

// 30 destinos más solicitados fuera de Guadalajara, cada uno con un domicilio céntrico
// concreto (no solo la ciudad) para que Google Maps geocodifique con precisión real.
const DESTINOS_LITE = [
  { label: "Ciudad de México, CDMX", direccion: "Plaza de la Constitución 1, Centro Histórico, 06010 Ciudad de México, CDMX" },
  { label: "Monterrey, N.L.", direccion: "Zaragoza 1000, Centro, 64000 Monterrey, N.L." },
  { label: "Puebla, Pue.", direccion: "4 Ote 2, Centro Histórico, 72000 Puebla, Pue." },
  { label: "León, Gto.", direccion: "Reforma 215, Centro, 37000 León de los Aldama, Gto." },
  { label: "Querétaro, Qro.", direccion: "Av. Corregidora Sur 1, Centro Histórico, 76000 Santiago de Querétaro, Qro." },
  { label: "San Luis Potosí, S.L.P.", direccion: "Jardín Hidalgo 100, Centro, 78000 San Luis Potosí, S.L.P." },
  { label: "Aguascalientes, Ags.", direccion: "Plaza de la Patria 100, Centro, 20000 Aguascalientes, Ags." },
  { label: "Toluca, Méx.", direccion: "Portal Madero 100, Centro, 50000 Toluca de Lerdo, Méx." },
  { label: "Morelia, Mich.", direccion: "Av. Madero Ote 63, Centro, 58000 Morelia, Mich." },
  { label: "Tijuana, B.C.", direccion: "Av. Revolución 1000, Zona Centro, 22000 Tijuana, B.C." },
  { label: "Mexicali, B.C.", direccion: "Calzada López Mateos 1400, Centro, 21100 Mexicali, B.C." },
  { label: "Hermosillo, Son.", direccion: "Blvd. Eusebio Kino 300, Centro, 83000 Hermosillo, Son." },
  { label: "Culiacán, Sin.", direccion: "Av. Álvaro Obregón 400, Centro, 80000 Culiacán, Sin." },
  { label: "Chihuahua, Chih.", direccion: "Calle Libertad 100, Centro, 31000 Chihuahua, Chih." },
  { label: "Torreón, Coah.", direccion: "Blvd. Independencia 1500, Centro, 27000 Torreón, Coah." },
  { label: "Saltillo, Coah.", direccion: "Av. Victoria 200, Centro, 25000 Saltillo, Coah." },
  { label: "Durango, Dgo.", direccion: "Av. 20 de Noviembre 100, Zona Centro, 34000 Durango, Dgo." },
  { label: "Zacatecas, Zac.", direccion: "Av. Hidalgo 405, Centro, 98000 Zacatecas, Zac." },
  { label: "Veracruz, Ver.", direccion: "Paseo del Malecón 100, Centro, 91700 Veracruz, Ver." },
  { label: "Xalapa, Ver.", direccion: "Enríquez 100, Centro, 91000 Xalapa-Enríquez, Ver." },
  { label: "Villahermosa, Tab.", direccion: "Av. Reforma 100, Centro, 86000 Villahermosa, Tab." },
  { label: "Mérida, Yuc.", direccion: "Calle 61 500, Centro, 97000 Mérida, Yuc." },
  { label: "Cancún, Q.R.", direccion: "Av. Tulum 200, Centro, 77500 Cancún, Q.R." },
  { label: "Oaxaca, Oax.", direccion: "Av. Independencia 700, Centro, 68000 Oaxaca de Juárez, Oax." },
  { label: "Tuxtla Gutiérrez, Chis.", direccion: "Av. Central Pte 100, Centro, 29000 Tuxtla Gutiérrez, Chis." },
  { label: "Acapulco, Gro.", direccion: "Costera Miguel Alemán 100, Centro, 39300 Acapulco de Juárez, Gro." },
  { label: "Cuernavaca, Mor.", direccion: "Av. Morelos Sur 100, Centro, 62000 Cuernavaca, Mor." },
  { label: "Pachuca, Hgo.", direccion: "Plaza Independencia 100, Centro, 42000 Pachuca de Soto, Hgo." },
  { label: "Tepic, Nay.", direccion: "Av. México 100, Centro, 63000 Tepic, Nay." },
  { label: "Colima, Col.", direccion: "Av. Rey Colimán 100, Centro, 28000 Colima, Col." },
];

export default function CotizadorLite() {
  const { user, vendedor, loading } = useAuth();

  const [equipos, setEquipos] = useState([]);
  const [loadingCatalogo, setLoadingCatalogo] = useState(true);
  const [origenModal, setOrigenModal] = useState(null);

  const [formData, setFormData] = useState({
    correo: "",
    nombre: "",
    apellido: "",
    empresa: "",
    telefono: "",
    tipoTelefono: PhoneType.CELULAR,
    tipoPersona: PersonType.FISICA_CONTACTO,
  });
  // Máximo 2 equipos por cotización Lite para no alargar demasiado la generación
  const MAX_EQUIPOS_LITE = 2;
  const [equiposSeleccionados, setEquiposSeleccionados] = useState([]);
  // "" = Guadalajara (Local, sin flete); cualquier otro valor es el domicilio céntrico exacto
  const [destino, setDestino] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [resultados, setResultados] = useState(null); // [{ folio, sheetUrl, pdfUrl }]

  const toggleEquipo = (eq) => {
    setEquiposSeleccionados((prev) => {
      if (prev.includes(eq)) return prev.filter((e) => e !== eq);
      if (prev.length >= MAX_EQUIPOS_LITE) {
        return prev;
      }
      return [...prev, eq];
    });
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiGetCatalogoEquipos();
        if (!mounted) return;
        const todos = [...(data.asia ?? []), ...(data.blade ?? [])];
        setEquipos(todos);
      } catch (err) {
        console.error("Error cargando catálogo:", err);
      } finally {
        if (mounted) setLoadingCatalogo(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (equiposSeleccionados.length === 0) {
      alert("Selecciona al menos un equipo");
      return;
    }

    // Contacto nuevo en DataCRM: pedir origen/canal/fase antes de generar nada
    let encontradosPrev = null;
    let extrasNuevo = {};
    try {
      const qsPre = new URLSearchParams();
      if (formData.correo) qsPre.set("email", formData.correo);
      if (formData.telefono) qsPre.set("movil", formData.telefono.replace(/\D/g, ""));
      const preRes = await fetch(`https://desarrollotecnologicoar.com/api25/contactos/buscar?${qsPre.toString()}`);
      encontradosPrev = (await preRes.json())?.data ?? [];
    } catch (err) {
      console.error("Pre-búsqueda DataCRM falló:", err);
    }
    if (encontradosPrev && encontradosPrev.length === 0) {
      const extras = await new Promise((resolve) => setOrigenModal({ resolve }));
      setOrigenModal(null);
      if (!extras) return;
      extrasNuevo = extras;
    }

    setIsGenerating(true);
    setError("");

    try {
      const contactoNombre = `${formData.nombre} ${formData.apellido}`.trim();

      // Mismo endpoint de BD que la cotización completa; cada equipo seleccionado
      // genera su propia cotización/folio, conservando la numeración unificada.
      const bdRes = await apiCrearCotizacionesConItems({
        vendedor_codigo: vendedor.codigo,
        vendedor_email: user.email,
        contacto_nombre: contactoNombre,
        contacto_email: formData.correo,
        telefono: formData.telefono,
        empresa: formData.empresa ?? "",
        moneda: "MXN",
        tipo_cambio: 17.98,
        equipos: equiposSeleccionados,
      });

      if (!bdRes?.ok || !bdRes.cotizaciones?.length) {
        throw new Error("No se generó la cotización en BD");
      }

      // Mismo paso de DataCRM que el flujo completo: busca el prospecto por correo/teléfono,
      // y si no existe lo registra, para que la cotización quede ligada a su ficha de contacto.
      let resolvedCrmUrl = "";

      const buildDataCrmUrl = (id) => {
        const record = id?.split("x")[1];
        return record
          ? `https://server8.datacrm.la/datacrm/asiarobotica/index.php?module=Contacts&view=Detail&record=${record}`
          : "";
      };

      const qsCrm = new URLSearchParams();
      if (formData.correo) qsCrm.set("email", formData.correo);
      if (formData.telefono) qsCrm.set("movil", formData.telefono.replace(/\D/g, ""));

      let encontrados = encontradosPrev;
      if (!encontrados) {
        const buscarRes = await fetch(
          `https://desarrollotecnologicoar.com/api25/contactos/buscar?${qsCrm.toString()}`
        );
        encontrados = (await buscarRes.json())?.data ?? [];
      }

      if (encontrados.length > 0) {
        const contacto = encontrados[0];
        resolvedCrmUrl = buildDataCrmUrl(contacto.id);
        const esPropio = contacto.assigned_user_id === vendedor.dataCrmId;
        const msg = esPropio
          ? `Este prospecto ya existe en DataCRM y es tuyo:\n${contacto.firstname} ${contacto.lastname}`
          : `Este prospecto ya existe en DataCRM y pertenece a otro vendedor:\n${contacto.firstname} ${contacto.lastname}\n\nLa cotización se generará de todas formas.`;
        alert(msg);
      } else {
        const crearRes = await fetch("https://desarrollotecnologicoar.com/api25/contactos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstname: "",
            lastname: contactoNombre,
            mobile: formData.telefono.replace(/\D/g, ""),
            email: formData.correo || "",
            assigned_user_id: vendedor.dataCrmId,
            mailingcountry: getCrmCountryFromPhone(formData.telefono),
            origin_creation_contact_pick: "App Mobile",
            ...extrasNuevo,
          }),
        });
        const crearData = await crearRes.json();
        if (crearData?.success && crearData?.data?.id) {
          resolvedCrmUrl = buildDataCrmUrl(crearData.data.id);
        }
      }

      // Se generan en serie (no en paralelo) para no saturar el script de Apps Script,
      // que ya serializa cada doGet() con LockService del lado del servidor.
      const resultadosGenerados = [];
      for (const { folio, modelo, cotizacion_item_id } of bdRes.cotizaciones) {
        const params = new URLSearchParams({
          folio: String(folio).trim(),
          cotizacion_id: String(cotizacion_item_id),
          folderId: vendedor.folderId,
          modelo,
          nombre: contactoNombre,
          empresa: formData.empresa ?? "",
          correo: formData.correo,
          telefono: formData.telefono,
          tipoTelefono: formData.tipoTelefono,
          situacionFiscal: formData.tipoPersona,
          correoVendedorAsia: user.email,
          correoVendedorBlade: vendedor.correoBlade,
          nombreVendedor: vendedor.nombre,
          telefonoVendedor: vendedor.telefono,
          crmUrl: resolvedCrmUrl || "",
          dataCrmId: vendedor.dataCrmId || "",
          dataCrmUsername: vendedor.dataCrmUsername || "",
          destino,
          // Todo el catálogo ya está validado para la promoción vigente de la expo
          promo: "true",
          incluirPropuestaComercial: "true",
        });

        const sheetRes = await fetch(`${SCRIPT_URL_LITE}?${params.toString()}`);
        if (!sheetRes.ok) throw new Error(`Error HTTP generando la cotización Lite (folio ${folio})`);

        const sheetData = await sheetRes.json();
        if (!sheetData.ok) {
          throw new Error(sheetData.error || `No se pudo generar la cotización Lite (folio ${folio})`);
        }

        const { sheetUrl, pdfUrl } = sheetData.result;

        const upd = await apiGuardarUrlSheet(folio, sheetUrl);
        if (!upd) console.warn("No se guardó url_sheet en BD para folio", folio);

        resultadosGenerados.push({ folio: String(folio).trim(), modelo, sheetUrl, pdfUrl });
      }

      setResultados(resultadosGenerados);
    } catch (err) {
      console.error("❌ Error en Cotización Lite:", err);
      setError(err.message || "Ocurrió un error al generar la cotización");
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) return <div className="p-10">Cargando sesión...</div>;
  if (!user) return <Login />;

  if (resultados) {
    return (
      <div className="min-h-full flex items-center justify-center bg-gray-50 px-4 py-10">
        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center">
          <h2 className="text-2xl font-black mb-6">
            {resultados.length > 1 ? "Cotizaciones Lite generadas" : "Cotización Lite generada"}
          </h2>

          <div className="flex flex-col gap-6 mb-6">
            {resultados.map((r) => (
              <div key={r.folio} className="border border-gray-100 rounded-xl p-4">
                <p className="text-gray-600 font-bold mb-1">Folio {r.folio}</p>
                <p className="text-xs text-gray-400 mb-3">{r.modelo}</p>
                <div className="flex flex-col gap-2">
                  <a
                    href={r.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#ED1C24] text-white px-6 py-3 rounded-xl font-bold"
                  >
                    Abrir PDF
                  </a>
                  <a
                    href={r.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 font-bold text-sm hover:underline"
                  >
                    Ver hoja de cálculo
                  </a>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => window.location.reload()}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold w-full"
          >
            Nueva cotización Lite
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="min-h-full bg-slate-50 flex flex-col">
      {origenModal && (
        <OrigenCrmModal
          onConfirm={(v) => origenModal.resolve(v)}
          onCancel={() => origenModal.resolve(null)}
        />
      )}
      <main className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 p-8 md:p-10 space-y-10">
          <div className="flex flex-col gap-1 -mt-2 mb-2">
            <h1 className="text-lg font-black tracking-tight uppercase leading-none">
              Cotización <span className="text-[#ED1C24]">Lite</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-medium tracking-[0.2em] uppercase">
              Entrega en Guadalajara · Promoción Expo
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              ["nombre", "Nombre", "text"],
              ["apellido", "Apellido", "text"],
              ["telefono", "Teléfono", "tel"],
              ["correo", "Correo Electrónico", "email"],
              ["empresa", "Empresa (opcional)", "text"],
            ].map(([name, label, type]) => (
              <div key={name} className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">
                  {label}
                </label>
                <input
                  required={name !== "empresa"}
                  type={type}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 font-medium"
                />
              </div>
            ))}
          </div>

          <section>
            <h3 className="font-black text-lg mb-1 text-[#ED1C24]">Selecciona el equipo</h3>
            <p className="text-xs text-gray-400 font-semibold mb-4">
              Hasta {MAX_EQUIPOS_LITE} equipos ({equiposSeleccionados.length}/{MAX_EQUIPOS_LITE} seleccionados)
            </p>
            {loadingCatalogo ? (
              <p className="text-sm text-gray-500 font-semibold">Cargando catálogo...</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {equipos.map((eq) => (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => toggleEquipo(eq)}
                    className={`px-4 py-4 rounded-xl text-xs font-bold border-2 transition ${
                      equiposSeleccionados.includes(eq)
                        ? "bg-gray-100 border-gray-900 text-gray-900"
                        : "bg-white border-gray-100 text-gray-500"
                    }`}
                  >
                    {eq}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="font-black text-lg mb-1 text-[#ED1C24]">Destino de entrega</h3>
            <p className="text-xs text-gray-400 font-semibold mb-4">
              Por default es Guadalajara (local, sin flete). Si es foráneo, elige la ciudad más cercana.
            </p>
            <select
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 font-medium"
            >
              <option value="">Guadalajara, Jal. (Local, sin flete)</option>
              {DESTINOS_LITE.map((d) => (
                <option key={d.label} value={d.direccion}>
                  {d.label}
                </option>
              ))}
            </select>
          </section>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isGenerating}
              className={`px-10 py-4 rounded-2xl font-black bg-[#ED1C24] text-white uppercase tracking-widest text-xs shadow-lg hover:bg-red-700 transition ${
                isGenerating ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isGenerating ? "Generando..." : "Generar cotización Lite"}
            </button>
          </div>
        </div>
      </main>

      <footer className="bg-[#231F20] text-gray-400 text-center py-6 text-xs">
        © 2026 Asia Robótica. Todos los derechos reservados.
      </footer>
    </form>
  );
}

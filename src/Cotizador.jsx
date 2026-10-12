import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  apiGetInfoVendedor,
  apiGetSigFolio,
  apiCrearCotizacion,
  apiIncrementarFolio,
  apiAgregarItemCotizacion,
  apiCrearCotizacionesConItems,
  apiGuardarUrlSheet
} from "./lib/api";

/* Componentes */
import Prospecto from "./components/prospecto";
import Origen from "./components/origen";
import Equipos from "./components/equipos";
import Resumen from "./components/resumen";

/* Types / Constantes */
import { PhoneType, PersonType } from "./types";
import { normalizeLegacyPhone, getCrmCountryFromPhone } from "./lib/countries";

import OrigenCrmModal from "./components/OrigenCrmModal";
import Login from "./components/login";
import { useAuth } from "./auth/AuthProvider";

/* Iconos simples */
const ChevronRight = () => <span>→</span>;
const ChevronLeft = () => <span>←</span>;
const Check = () => <span>✓</span>;

// URL nueva (DataCRM)
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwknxoUXrba3x-i4pcVFntcnufWrOq62qFhIMt12l8V3tzEZpcCirOoBVa-g3aixGq6/exec";

const SCRIPT_EMAIL_URL =
  "https://script.google.com/macros/s/AKfycbzVoZHcf245fOicMGh5zeiLFPToBjh-QneJfcrW98fakMcEBW00tPO3ba_frnNpEnAK/exec";

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const displayName = user?.displayName?.trim() || "";
  const email = user?.email?.trim() || "";
  const photoURL = user?.photoURL || "";

  const initial = useMemo(() => {
    const base = displayName || email || "U";
    return base.charAt(0).toUpperCase();
  }, [displayName, email]);

  useEffect(() => {
    function onDocMouseDown(e) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10 transition"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {/* Avatar */}
        <div className="h-9 w-9 rounded-full overflow-hidden bg-white/10 flex items-center justify-center text-sm font-black">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName || email || "Usuario"}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-white">{initial}</span>
          )}
        </div>

        {/* Info (oculta en móvil) */}
        <div className="hidden md:flex flex-col items-start leading-tight">
          <span className="text-xs font-black">
            {displayName || "Usuario"}
          </span>
          <span className="text-[11px] text-white/70">
            {email}
          </span>
        </div>

        <span className="text-white/70 text-xs">▾</span>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden"
          role="menu"
        >
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-black text-gray-900">
              {displayName || "Usuario"}
            </p>
            <p className="text-xs text-gray-500 break-all">
              {email}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full text-left px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
            role="menuitem"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}

export default function Cotizador() {
  const { user, vendedor, loading } = useAuth();

  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCrmImporting, setIsCrmImporting] = useState(false); // solo para el botón Vincular CRM
  const [isGenerating, setIsGenerating] = useState(false);     // solo para la generación de cotizaciones
  const [crmUrl, setCrmUrl] = useState("");
  const [origenModal, setOrigenModal] = useState(null);
  const pedirOrigenCrm = () => new Promise((resolve) => setOrigenModal({ resolve }));

  // Aviso de duplicado en DataCRM: null (sin verificar), 'checking',
  // { status: 'found'|'not_found', esPropio, contactoNombre, propietarioNombre }
  const [crmMatch, setCrmMatch] = useState(null);
  const vendedoresCrmRef = useRef(null);

  const [sheetUrl, setSheetUrl] = useState(null);
  const [folioGenerado, setFolioGenerado] = useState(null);

  const [cotizacionesGeneradas, setCotizacionesGeneradas] = useState([]);

  // Progress tracking
  // Each item: { id, modelo, folio, status: 'pending'|'working'|'done'|'error' }
  const [progressItems, setProgressItems] = useState([]);
  const [progressPhase, setProgressPhase] = useState(''); // 'preparing'|'sheets'|'notifying'

  const setItemStatus = (id, patch) =>
    setProgressItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );

  const [formData, setFormData] = useState({
    correo: "",
    nombre: "",
    apellido: "",
    telefono: "",
    paisTelefono: "MX",
    tipoTelefono: PhoneType.CELULAR,
    tipoPersona: PersonType.FISICA_CONTACTO,
    origen: "WhatsApp",
    equiposAsia: [],
    equiposBlade: []
  });

  /* Verifica si el contacto (correo/tel) ya existe en DataCRM y de quién es */
  const resolverNombreVendedorCrm = async (userId, fallback = "otro vendedor") => {
    if (!userId) return fallback;
    // DataCRM a veces da el id completo ("19x30") y a veces solo el numérico ("30")
    const idCompleto = userId.includes("x") ? userId : `19x${userId}`;
    if (!vendedoresCrmRef.current) {
      try {
        const r = await fetch("https://desarrollotecnologicoar.com/api25/usuarios/vendedores");
        const j = await r.json();
        vendedoresCrmRef.current = j?.data || [];
      } catch {
        vendedoresCrmRef.current = [];
      }
    }
    const u = vendedoresCrmRef.current.find((v) => v.id === idCompleto);
    return u ? `${u.first_name || ""} ${u.last_name || ""}`.trim() || fallback : fallback;
  };

  const verificarContactoCrm = async () => {
    if (!formData.correo && !formData.telefono) {
      setCrmMatch(null);
      return;
    }
    setCrmMatch({ status: "checking" });
    try {
      const qs = new URLSearchParams();
      if (formData.correo) qs.set("email", formData.correo);
      if (formData.telefono) qs.set("movil", formData.telefono.replace(/\D/g, ""));

      const r = await fetch(`https://desarrollotecnologicoar.com/api25/contactos/buscar?${qs.toString()}`);
      const j = await r.json();
      const encontrados = j?.data ?? [];

      if (!encontrados.length) {
        setCrmMatch({ status: "not_found" });
        return;
      }

      const contacto = encontrados[0];
      const esPropio = contacto.assigned_user_id === vendedor.dataCrmId;

      // Qué fue lo que hizo match: correo, teléfono o ambos
      const correoCoincide =
        !!formData.correo && !!contacto.email &&
        formData.correo.trim().toLowerCase() === contacto.email.trim().toLowerCase();
      const telefonoIngresado = formData.telefono.replace(/\D/g, "");
      const telefonoCoincide =
        !!telefonoIngresado && !!contacto.mobile &&
        (contacto.mobile.endsWith(telefonoIngresado.slice(-8)) || telefonoIngresado.endsWith(contacto.mobile.slice(-8)));
      const coincidePor = [correoCoincide && "correo", telefonoCoincide && "teléfono"].filter(Boolean).join(" y ");

      const propietarioNombre = await resolverNombreVendedorCrm(contacto.assigned_user_id);

      // DataCRM usa distintos separadores/formatos según cómo se agregó el colaborador:
      // "19x48,19x31" (ids completos con coma) o "30 |##| 37 |##| 26" (ids sueltos con |##|)
      const collaboratorIds = (contacto.collaborators || "")
        .split(/\s*\|##\|\s*|,/)
        .map((id) => id.trim())
        .filter(Boolean);
      const compartidoCon = await Promise.all(
        collaboratorIds.map((id) => resolverNombreVendedorCrm(id, `Vendedor ${id}`))
      );

      setCrmMatch({
        status: "found",
        esPropio,
        contactoNombre: `${contacto.firstname} ${contacto.lastname}`.trim(),
        propietarioNombre,
        compartidoCon,
        coincidePor: coincidePor || "datos similares",
      });
    } catch (err) {
      console.error("Error verificando contacto en DataCRM:", err);
      setCrmMatch(null);
    }
  };

  /* Navegación */
  const nextStep = () => {
    if (step === 1) verificarContactoCrm();
    setStep((s) => {
      const next = Math.min(s + 1, 3);
      console.log("STEP ACTUAL:", s, "→ STEP SIGUIENTE:", next);
      return next;
    });
  };
  
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  /* Inputs */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  /* Toggle equipos */
  const handleToggleEquipo = (equipo, key) => {
    setFormData((p) => ({
      ...p,
      [key]: p[key].includes(equipo)
        ? p[key].filter((e) => e !== equipo)
        : [...p[key], equipo]
    }));
  };

  /* Importación rápida CRM (DataCRM) */
  const handleCrmImport = async () => {
    const rawUrl = (crmUrl || "").trim();
    if (!rawUrl) return;

    setIsCrmImporting(true);

    try {
      // ✅ Esto URL-encodea todo (incluyendo #)
      const qs = new URLSearchParams({ url: rawUrl }).toString();

      const endpoint = `https://desarrollotecnologicoar.com/api25/prospecto?${qs}`;

      const r = await fetch(endpoint, { method: "GET" });
      const j = await r.json();

      if (!r.ok || !j?.ok) {
        throw new Error(j?.error || "No se pudo importar el prospecto del CRM");
      }

      const v = j.view || {};
      console.log(v);
      const origen = v.origen || "WhatsApp";

      const { digits: telefonoNormalizado, iso2 } = normalizeLegacyPhone(
        v.movil || v.telefono || formData.telefono
      );

      setFormData((p) => ({
        ...p,
        correo: v.correo || p.correo || "",
        nombre: v.nombre || p.nombre || "",
        apellido: v.apellidos || p.apellido || "",
        telefono: telefonoNormalizado || p.telefono || "",
        paisTelefono: telefonoNormalizado ? iso2 : p.paisTelefono,
        empresa: v.empresa || p.empresa || "",
        origen,
      }));

      // (opcional) si quieres avanzar automático al siguiente paso:
      // nextStep();

    } catch (e) {
      console.error("CRM import error:", e);
      setCrmUrl("");
      alert(`No se pudo vincular CRM: ${e.message}`);
    } finally {
      setIsCrmImporting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const vendedorCodigo = vendedor.codigo;
    const vendedorEmail = user.email;
    const vendedorEmailBlade = vendedor.correoBlade;
    const dataCrmId = vendedor.dataCrmId;
    const dataCrmUsername = vendedor.dataCrmUsername;


    const folderId = vendedor.folderId;

    const equipos = [...formData.equiposAsia, ...formData.equiposBlade];

    if (!equipos.length) {
      alert("Selecciona al menos un equipo");
      return;
    }

    // Contacto nuevo en DataCRM: pedir origen/canal/fase antes de generar nada
    let encontradosPrev = null;
    let extrasNuevo = {};
    if (!crmUrl) {
      try {
        const qsPre = new URLSearchParams();
        if (formData.correo) qsPre.set('email', formData.correo);
        if (formData.telefono) qsPre.set('movil', formData.telefono.replace(/\D/g, ''));
        const preRes = await fetch(`https://desarrollotecnologicoar.com/api25/contactos/buscar?${qsPre.toString()}`);
        encontradosPrev = (await preRes.json())?.data ?? [];
      } catch (err) {
        console.error('Pre-búsqueda DataCRM falló:', err);
      }
      if (encontradosPrev && encontradosPrev.length === 0) {
        const extras = await pedirOrigenCrm();
        setOrigenModal(null);
        if (!extras) return;
        extrasNuevo = extras;
      }
    }

    setIsGenerating(true);

    // Inicializar lista de progreso con los equipos seleccionados
    const progressInit = equipos.map((modelo, i) => ({
      id: i,
      modelo,
      folio: null,
      status: 'pending',
    }));
    setProgressItems(progressInit);
    setProgressPhase('preparing');

    try {
      // =========================
      // 1) CREAR TODO EN BD (ATÓMICO)
      // =========================
      const contactoNombre = `${formData.nombre} ${formData.apellido}`.trim();

      const bdRes = await apiCrearCotizacionesConItems({
        vendedor_codigo: vendedorCodigo,
        vendedor_email: vendedorEmail,
        contacto_nombre: contactoNombre,
        contacto_email: formData.correo,
        telefono: formData.telefono,
        empresa: formData.empresa ?? "",
        moneda: "MXN",
        tipo_cambio: 17.98,
        equipos, // <- arreglo
      });

      if (!bdRes?.ok || !Array.isArray(bdRes.cotizaciones) || !bdRes.cotizaciones.length) {
        throw new Error("No se generaron cotizaciones en BD");
      }

      // Asignar folios a los items de progreso
      setProgressItems(
        bdRes.cotizaciones.map((c, i) => ({
          id: i,
          modelo: c.modelo,
          folio: String(c.folio).trim(),
          status: 'pending',
        }))
      );
      setProgressPhase('sheets');

      // =========================
      // 2) VERIFICAR / REGISTRAR EN DataCRM (solo si no viene de URL)
      // =========================
      let resolvedCrmUrl = crmUrl;
      let notificarFlorencia = 'false';
      let propietarioId = '';

      // construye la URL de DataCRM a partir del id compuesto ("12xNNNNN")
      const buildDataCrmUrl = (id) => {
        const record = id?.split('x')[1];
        return record
          ? `https://server8.datacrm.la/datacrm/asiarobotica/index.php?module=Contacts&view=Detail&record=${record}`
          : '';
      };

      if (!crmUrl) {
        const qs = new URLSearchParams();
        if (formData.correo) qs.set('email', formData.correo);
        if (formData.telefono) qs.set('movil', formData.telefono.replace(/\D/g, ''));

        let encontrados = encontradosPrev;
        if (!encontrados) {
          const buscarRes = await fetch(
            `https://desarrollotecnologicoar.com/api25/contactos/buscar?${qs.toString()}`
          );
          encontrados = (await buscarRes.json())?.data ?? [];
        }

        if (encontrados.length > 0) {
          const contacto = encontrados[0];
          resolvedCrmUrl = buildDataCrmUrl(contacto.id);
          const esPropio = contacto.assigned_user_id === dataCrmId;
          if (!esPropio) propietarioId = contacto.assigned_user_id;
          const msg = esPropio
            ? `Este prospecto ya existe en DataCRM y es tuyo:\n${contacto.firstname} ${contacto.lastname}`
            : `Este prospecto ya existe en DataCRM y pertenece a otro vendedor:\n${contacto.firstname} ${contacto.lastname}\n\nSe notificará a Florencia. La cotización se generará de todas formas.`;
          alert(msg);
          notificarFlorencia = (!esPropio).toString();
        } else {
          // Registrar contacto nuevo en DataCRM
          const crearRes = await fetch('https://desarrollotecnologicoar.com/api25/contactos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstname: '',
              lastname: `${formData.nombre} ${formData.apellido || ''}`.trim(),
              mobile: formData.telefono.replace(/\D/g, ''),
              email: formData.correo || '',
              assigned_user_id: dataCrmId,
              mailingcountry: getCrmCountryFromPhone(formData.telefono),
              origin_creation_contact_pick: 'App Mobile',
              ...extrasNuevo,
            }),
          });
          const crearData = await crearRes.json();
          if (crearData?.success && crearData?.data?.id) {
            resolvedCrmUrl = buildDataCrmUrl(crearData.data.id);
          }
        }
      }

      // =========================
      // 3) CREAR GOOGLE SHEETS (UNO POR COTIZACIÓN)
      // =========================
      const nuevasCotizaciones = [];

      for (const c of bdRes.cotizaciones) {
        const folio = String(c.folio).trim();
        const equipo = c.modelo;
        const itemId = c.cotizacion_item_id;
        const idx = bdRes.cotizaciones.indexOf(c);

        setItemStatus(idx, { status: 'working' });

        const params = new URLSearchParams({
          folio,
          cotizacion_id: String(itemId), // 👈 NUEVO
          nombre: contactoNombre,
          empresa: formData.empresa ?? "",
          correo: formData.correo,
          telefono: formData.telefono,
          tipoTelefono: formData.tipoTelefono,
          situacionFiscal: formData.tipoPersona,
          modelo: equipo,
          folderId,
          correoVendedorAsia: vendedorEmail,
          correoVendedorBlade: vendedorEmailBlade,
          nombreVendedor: nombre_completo,
          telefonoVendedor: telefonoVendedor,
          crmUrl: resolvedCrmUrl || "",
          dataCrmId: dataCrmId || "",
          dataCrmUsername: dataCrmUsername || "",
          notificarFlorencia: idx === 0 ? notificarFlorencia : 'false',
          propietarioId: idx === 0 ? propietarioId : '',
        });

        const sheetRes = await fetch(`${SCRIPT_URL}?${params.toString()}`);
        if (!sheetRes.ok) {
          setItemStatus(idx, { status: 'error' });
          throw new Error("Error HTTP creando Google Sheet");
        }

        const sheetData = await sheetRes.json();
        if (!sheetData.ok) {
          setItemStatus(idx, { status: 'error' });
          throw new Error("No se pudo crear la cotización en Google Sheets");
        }

        const sheetUrl = String(sheetData.result.url).trim();

        // ✅ guardar url_sheet en BD
        const upd = await apiGuardarUrlSheet(folio, sheetUrl);
        if (!upd) console.warn("No se guardó url_sheet en BD para folio", folio);

        nuevasCotizaciones.push({
          folio: String(sheetData.result.folio).trim(),
          modelo: equipo,
          url: sheetData.result.url,
          cotizacion_id: itemId,
        });

        setItemStatus(idx, { status: 'done', folio: String(sheetData.result.folio).trim() });
      }

      const foliosGenerados = nuevasCotizaciones.map((x) => x.folio);

      if (!foliosGenerados.length) {
        throw new Error("No se generaron cotizaciones");
      }

      // Guardar estado
      setCotizacionesGeneradas(nuevasCotizaciones);
      setProgressPhase('notifying');

      // 🔗 Link dinámico
      const linkCotizaciones =
        `https://ventas.desarrollotecnologicoar.com/mis-cotizaciones/${foliosGenerados.join("@")}`;

      console.log("Link generado:", linkCotizaciones);

      // =========================
      // 4) WHATSAPP
      // =========================
      const whatsappRes = await fetch(
        "https://desarrollotecnologicoar.com/api5/enviar_cotizaciones",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            telefono: telefonoVendedor,
            nombre: nombre_completo,
            cantidad: foliosGenerados.length,
            listado: linkCotizaciones,
          }),
        }
      );

      if (!whatsappRes.ok) {
        throw new Error("No se pudo enviar el mensaje de WhatsApp");
      }

      // =========================
      // 5) CORREO (APPS SCRIPT doGet)
      // =========================
      const emailParams = new URLSearchParams({
        destinatario: vendedorEmail,
        cliente: formData.empresa ?? formData.nombre,
        vendedor: nombre_completo,
        folios: foliosGenerados.join(","), // 641,642,643
        ids_hojas: nuevasCotizaciones.map((c) => c.url).join(","),
      });

      const emailRes = await fetch(
        `https://script.google.com/macros/s/AKfycbzVoZHcf245fOicMGh5zeiLFPToBjh-QneJfcrW98fakMcEBW00tPO3ba_frnNpEnAK/exec?${emailParams.toString()}`
      );

      const emailData = await emailRes.json();
      if (!emailData.success) {
        throw new Error("No se pudo enviar el correo");
      }

      // ✅ TODO CORRECTO
      setIsSubmitted(true);

    } catch (error) {
      console.error("❌ Error en proceso de cotización:", error);
      alert("Ocurrió un error al generar la cotización");
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return <div className="p-10">Cargando sesión...</div>;
  }

  if (!user) {
    return <Login />;
  }

  const telefonoVendedor = vendedor.telefono.replace(/\D/g, "");
  const nombre_completo = vendedor.nombre;

  /* ── Pantalla de progreso ── */
  if (isGenerating) {
    const total = progressItems.length + 1; // +1 for notifications step
    const done = progressItems.filter((it) => it.status === 'done').length;
    const pct = progressPhase === 'notifying'
      ? Math.round(((done + 1) / total) * 100)
      : progressPhase === 'preparing'
      ? 5
      : Math.round((done / total) * 100);

    const phaseLabel = {
      preparing: 'Registrando en base de datos…',
      sheets: `Generando hojas de Google Sheets…`,
      notifying: 'Enviando notificaciones…',
    }[progressPhase] ?? 'Procesando…';

    return (
      <div className="min-h-full bg-slate-900 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-full text-xs font-bold mb-4 uppercase tracking-widest">
              <span className="w-2 h-2 bg-[#ED1C24] rounded-full animate-pulse" />
              Generando cotizaciones
            </div>
            <h2 className="text-2xl font-black text-white mb-1">
              {pct < 100 ? `${pct}% completado` : '¡Todo listo!'}
            </h2>
            <p className="text-white/50 text-sm">{phaseLabel}</p>
          </div>

          {/* Progress bar */}
          <div className="relative h-2 bg-white/10 rounded-full mb-8 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#ED1C24] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Machine list */}
          <div className="space-y-2">
            {progressItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  item.status === 'done'
                    ? 'bg-green-500/15 border border-green-500/30'
                    : item.status === 'working'
                    ? 'bg-white/10 border border-white/20'
                    : item.status === 'error'
                    ? 'bg-red-500/15 border border-red-500/30'
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                {/* Status icon */}
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                  {item.status === 'done' && (
                    <span className="text-green-400 text-base">✓</span>
                  )}
                  {item.status === 'working' && (
                    <span className="text-white text-base animate-spin inline-block">◌</span>
                  )}
                  {item.status === 'error' && (
                    <span className="text-red-400 text-base">✕</span>
                  )}
                  {item.status === 'pending' && (
                    <span className="text-white/30 text-base">○</span>
                  )}
                </div>

                {/* Modelo */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${
                    item.status === 'done' ? 'text-green-300'
                    : item.status === 'error' ? 'text-red-300'
                    : item.status === 'working' ? 'text-white'
                    : 'text-white/40'
                  }`}>
                    {item.modelo}
                  </p>
                  {item.folio && (
                    <p className="text-xs text-white/40">Folio {item.folio}</p>
                  )}
                </div>

                {/* Badge */}
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                  item.status === 'done' ? 'bg-green-500/20 text-green-300'
                  : item.status === 'working' ? 'bg-white/20 text-white'
                  : item.status === 'error' ? 'bg-red-500/20 text-red-300'
                  : 'bg-white/5 text-white/30'
                }`}>
                  {item.status === 'done' ? 'Listo'
                    : item.status === 'working' ? 'Procesando…'
                    : item.status === 'error' ? 'Error'
                    : 'Pendiente'}
                </span>
              </div>
            ))}

            {/* Notifications row */}
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-300 ${
              progressPhase === 'notifying'
                ? 'bg-white/10 border-white/20'
                : 'bg-white/5 border-white/10'
            }`}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                {progressPhase === 'notifying'
                  ? <span className="text-white text-base animate-spin inline-block">◌</span>
                  : <span className="text-white/30 text-base">○</span>}
              </div>
              <p className={`text-sm font-bold flex-1 ${
                progressPhase === 'notifying' ? 'text-white' : 'text-white/30'
              }`}>
                Notificaciones (WhatsApp + correo)
              </p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                progressPhase === 'notifying'
                  ? 'bg-white/20 text-white'
                  : 'bg-white/5 text-white/30'
              }`}>
                {progressPhase === 'notifying' ? 'Enviando…' : 'Pendiente'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Pantalla final */
  if (isSubmitted) {
    return (
      <div className="min-h-full flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full">
          <h2 className="text-2xl font-black mb-2 text-center">
            Cotizaciones generadas
          </h2>

          <p className="text-gray-600 mb-6 text-center">
            Se generaron {cotizacionesGeneradas.length} cotizaciones en Google Sheets.
          </p>

          {/* LISTADO */}
          <div className="space-y-3 mb-6">
            {cotizacionesGeneradas.map((cot, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3"
              >
                <div>
                  <p className="font-bold text-sm">
                    Folio {cot.folio}
                  </p>
                  <p className="text-xs text-gray-500">
                    {cot.modelo}
                  </p>
                </div>

                <a
                  href={cot.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#ED1C24] font-bold text-sm hover:underline flex items-center gap-1"
                  title="Abrir cotización"
                >
                  Abrir
                  <span className="text-base">↗</span>
                </a>
              </div>
            ))}
          </div>

          <button
            onClick={() => window.location.reload()}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold w-full"
          >
            Nueva cotización
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="min-h-full bg-slate-50 flex flex-col"
    >
      {origenModal && (
        <OrigenCrmModal
          onConfirm={(v) => origenModal.resolve(v)}
          onCancel={() => origenModal.resolve(null)}
        />
      )}
      <main className="flex-1 max-w-4xl mx-auto px-4 py-10 w-full">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">

          {/* CONTENIDO DEL STEP */}
          <div className="p-8 md:p-10">
            {step >= 2 && crmMatch && (
              <div className="mb-6">
                {crmMatch.status === "checking" && (
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 text-gray-500 text-xs font-bold">
                    Verificando contacto en DataCRM...
                  </span>
                )}
                {crmMatch.status === "found" && (
                  <div
                    className={`rounded-2xl border px-4 py-3 text-xs space-y-1 ${
                      crmMatch.esPropio
                        ? "bg-green-50 border-green-200 text-green-800"
                        : "bg-amber-50 border-amber-200 text-amber-900"
                    }`}
                  >
                    <p className="font-black">
                      {crmMatch.esPropio ? "✓" : "⚠"} Contacto ya existe en DataCRM: {crmMatch.contactoNombre}
                    </p>
                    <p>
                      <span className="font-bold">Coincide por:</span> {crmMatch.coincidePor}
                    </p>
                    <p>
                      <span className="font-bold">Propietario:</span>{" "}
                      {crmMatch.propietarioNombre}
                      {crmMatch.esPropio ? " (tú)" : ""}
                    </p>
                    <p>
                      <span className="font-bold">Compartido con:</span>{" "}
                      {crmMatch.compartidoCon.length ? crmMatch.compartidoCon.join(", ") : "nadie"}
                    </p>
                  </div>
                )}
                {crmMatch.status === "not_found" && (
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold">
                    Contacto nuevo — se creará en DataCRM
                  </span>
                )}
              </div>
            )}

            {step === 1 && (
              <Prospecto
                formData={formData}
                handleChange={handleChange}
                crmUrl={crmUrl}
                setCrmUrl={setCrmUrl}
                handleCrmImport={handleCrmImport}
                isImporting={isCrmImporting}
              />
            )}

            {step === 2 && (
              <Equipos
                formData={formData}
                handleToggleEquipo={handleToggleEquipo}
              />
            )}

            {step === 3 && (
              <Resumen formData={formData} />
            )}
          </div>

          {/* BARRA DE NAVEGACIÓN (DENTRO DE LA CARD) */}
          <div className="bg-gray-50 px-8 py-6 flex items-center justify-between border-t border-gray-100">
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1}
              className={`flex items-center gap-2 font-bold ${step === 1 ? "opacity-0" : "text-gray-500 hover:text-black"
                }`}
            >
              <ChevronLeft /> Atrás
            </button>

            {step == 3 ? (
              <>
                {/* <button
                  type="button"
                  onClick={nextStep}
                  className="bg-[#ED1C24] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:bg-red-700 transition"
                >
                  Continuar <ChevronRight />
                </button> */}
                <button
                  type="submit"
                  disabled={isGenerating}
                  className={`px-10 py-4 rounded-2xl font-black ${isGenerating ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                >
                  {isGenerating ? "Generando..." : "Enviar"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={nextStep}
                className="bg-[#ED1C24] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:bg-red-700 transition"
              >
                Continuar <ChevronRight />
              </button>
            )}
          </div>

        </div>
      </main>

      <footer className="bg-[#231F20] text-gray-400 text-center py-6 text-xs">
        © 2026 Asia Robótica. Todos los derechos reservados.
      </footer>

    </form>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, FileText, Zap, ShieldCheck, ChevronDown, ChevronRight, LogOut, Search, Archive, BarChart3, XCircle } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../auth/AuthProvider";
import { apiGetMisCotizaciones } from "../lib/api";
import { StatusBadge } from "../lib/cotizacionFormat";
import logoAR from "../assets/logo_ar.png";
import { COTIZACION_STATUS_ITEMS, LEGACY_UPNIFY_ITEMS, canAccessLegacyUpnify } from "./navConfig";

export default function AppLayout({ children }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const onCotizaciones = pathname.startsWith("/cotizaciones");
  const [cotizacionesOpen, setCotizacionesOpen] = useState(onCotizaciones);
  const activeStatus = new URLSearchParams(search).get("status") || "";

  const onLegacy = pathname.startsWith("/legacy");
  const [legacyOpen, setLegacyOpen] = useState(onLegacy);
  const canSeeLegacy = canAccessLegacyUpnify(user, isAdmin);

  // Búsqueda de folio en tiempo real (barra estilo Shopify)
  const [myCotizaciones, setMyCotizaciones] = useState([]);
  const [folioQuery, setFolioQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    if (!user?.email) return;
    apiGetMisCotizaciones(user.email).then((data) => setMyCotizaciones(data.items || [])).catch(() => {});
  }, [user?.email]);

  useEffect(() => {
    function onDocMouseDown(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  const folioResults = useMemo(() => {
    const q = folioQuery.trim();
    if (!q) return [];
    const ql = q.toLowerCase();
    return myCotizaciones
      .filter(
        (it) =>
          it.folio?.toString().includes(q) ||
          it.contacto_nombre?.toLowerCase().includes(ql) ||
          it.empresa?.toLowerCase().includes(ql) ||
          it.telefono?.toString().includes(q)
      )
      .slice(0, 8);
  }, [folioQuery, myCotizaciones]);

  const goToFolio = (folio) => {
    navigate(`/cotizaciones/${folio}`);
    setFolioQuery("");
    setSearchOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (folioResults.length > 0) goToFolio(folioResults[0].folio);
  };

  const displayName = user?.displayName || user?.email || "";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navLinkCls = (active) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-gray-100 text-gray-900"
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`;

  // Sin sesión: solo el contenido (pantalla de login), sin header ni sidebar.
  if (!user) {
    return children;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ─── Header oscuro (estilo Shopify) ─── */}
      <header className="h-14 shrink-0 bg-[#1a1a1a] flex items-center gap-4 px-4 z-20">
        <form
          onSubmit={handleSearchSubmit}
          ref={searchBoxRef}
          className="flex-1 max-w-xl mx-auto relative"
        >
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={folioQuery}
            onChange={(e) => {
              setFolioQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Buscar folio, cliente, empresa o teléfono…"
            className="w-full bg-white/10 focus:bg-white/15 text-white placeholder-white/40 text-sm rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-white/30 transition-colors"
          />

          {/* Card de resultados en tiempo real */}
          {searchOpen && folioQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-30">
              {folioResults.length === 0 ? (
                <p className="px-4 py-4 text-sm text-gray-400 text-center">Sin resultados para "{folioQuery.trim()}"</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                  {folioResults.map((cot) => (
                    <li key={cot.id}>
                      <button
                        type="button"
                        onClick={() => goToFolio(cot.folio)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-black text-gray-900">Folio {cot.folio}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {cot.contacto_nombre || cot.empresa || "—"}
                          </p>
                        </div>
                        <StatusBadge status={cot.status} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </form>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* ─── Sidebar (estilo Shopify) ─── */}
        <aside className="w-60 shrink-0 bg-white border-r border-gray-200/80 flex flex-col">
          {/* Brand */}
          <Link to="/" className="h-16 flex items-center gap-2.5 px-4 border-b border-gray-200/80">
            <img src={logoAR} alt="Asia Robótica" className="w-8 h-8 rounded-md object-contain" />
            <span className="text-sm font-bold text-gray-900">Asia Robótica</span>
          </Link>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          <Link to="/" className={navLinkCls(pathname === "/")}>
            <Home size={16} />
            Inicio
          </Link>

          {/* Mis cotizaciones + submenu (ordenado por estatus, boletines al final) */}
          <div>
            <button
              type="button"
              onClick={() => setCotizacionesOpen((v) => !v)}
              className={`w-full ${navLinkCls(onCotizaciones && !cotizacionesOpen)} justify-between`}
            >
              <span className="flex items-center gap-2.5">
                <FileText size={16} />
                Mis cotizaciones
              </span>
              {cotizacionesOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {cotizacionesOpen && (
              <div className="mt-0.5 ml-[26px] border-l border-gray-200 pl-3 space-y-0.5">
                {COTIZACION_STATUS_ITEMS.map((item) => {
                  const active = onCotizaciones && activeStatus === item.key;
                  return (
                    <Link
                      key={item.key || "todas"}
                      to={item.key ? `/cotizaciones?status=${item.key}` : "/cotizaciones"}
                      className={`block px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-gray-100 text-gray-900"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link to="/handshakes" className={navLinkCls(pathname === "/handshakes")}>
            <Zap size={16} />
            Handshakes
          </Link>

          <Link to="/solicitudes-cancelacion" className={navLinkCls(pathname === "/solicitudes-cancelacion")}>
            <XCircle size={16} />
            Solicitudes de cancelación
          </Link>

          <Link to="/dashboard-ventas" className={navLinkCls(pathname === "/dashboard-ventas")}>
            <BarChart3 size={16} />
            Dashboard de ventas
          </Link>

          {/* Legacy Upnify + submenu (consulta histórica, solo lectura) — piloto: solo testers/admin */}
          {canSeeLegacy && (
          <div>
            <button
              type="button"
              onClick={() => setLegacyOpen((v) => !v)}
              className={`w-full ${navLinkCls(onLegacy && !legacyOpen)} justify-between`}
            >
              <span className="flex items-center gap-2.5">
                <Archive size={16} />
                Legacy Upnify
              </span>
              {legacyOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {legacyOpen && (
              <div className="mt-0.5 ml-[26px] border-l border-gray-200 pl-3 space-y-0.5">
                {LEGACY_UPNIFY_ITEMS.map((item) => {
                  const active = pathname === item.path;
                  return (
                    <Link
                      key={item.key}
                      to={item.path}
                      className={`block px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-gray-100 text-gray-900"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          )}

          {/* Cotización Lite: solo se usa en expos, oculta del menú por ahora */}
          {false && (
            <Link to="/cotizacion-lite" className={navLinkCls(pathname === "/cotizacion-lite")}>
              <Zap size={16} />
              Cotización Lite
            </Link>
          )}

          {isAdmin && (
            <Link to="/admin/catalogo" className={navLinkCls(pathname.startsWith("/admin"))}>
              <ShieldCheck size={16} />
              Admin
            </Link>
          )}
        </nav>

        {/* User */}
        {displayName && (
          <div className="border-t border-gray-200/80 px-4 py-3 flex items-center gap-2.5">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center text-xs font-bold">
              {initials || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-gray-900 truncate">{displayName}</p>
              <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut(auth).then(() => window.location.reload())}
              title="Cerrar sesión"
              className="shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
        </aside>

        {/* ─── Content ─── */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

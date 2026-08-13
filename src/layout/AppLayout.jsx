import { Link, useLocation } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import logoAR from "../assets/logo_ar.png";

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const { user, isAdmin } = useAuth();

  const displayName = user?.displayName || user?.email || "";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ─── Top bar ─── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logoAR}
              alt="Asia Robótica"
              className="w-9 h-9 rounded-lg object-contain shadow-sm group-hover:shadow-md group-hover:shadow-red-500/20 transition-shadow"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-gray-900 leading-none">Asia Robótica</p>
              <p className="text-[11px] text-gray-400">Cotizador</p>
            </div>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                pathname === "/"
                  ? "bg-gray-100 text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Inicio
            </Link>

            {isAdmin && (
              <Link
                to="/admin/catalogo"
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  pathname.startsWith("/admin")
                    ? "bg-amber-50 text-amber-700 shadow-sm"
                    : "text-amber-600 hover:text-amber-800 hover:bg-amber-50"
                }`}
              >
                <ShieldCheck size={16} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
          </nav>

          {/* User */}
          <div className="flex items-center gap-3">
            {displayName && (
              <div className="hidden md:flex flex-col items-end text-right">
                <span className="text-sm font-semibold text-gray-900">{displayName}</span>
                <span className="text-[11px] text-gray-400">{user?.email}</span>
              </div>
            )}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center text-sm font-bold shadow-sm">
              {initials || "?"}
            </div>
          </div>
        </div>
      </header>

      {/* ─── Content ─── */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

import { useState } from "react";
import { useAuth } from "../auth/AuthProvider.jsx";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { signInWithGoogle } = useAuth();
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  const login = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      nav("/");
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-4">
      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10">

        {/* Logo / Marca */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-black tracking-tight">
            Asia <span className="text-[#ED1C24]">Robótica</span>
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Accede a tu panel de cotizaciones
          </p>
        </div>

        {/* Botón Google */}
        <button
          onClick={login}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-3
            rounded-xl border border-gray-300
            py-3 font-bold transition
            ${loading
              ? "opacity-60 cursor-not-allowed"
              : "hover:bg-gray-50 active:scale-[0.99]"
            }`}
        >
          {/* Icono Google */}
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.9 0 6.5 1.7 8 3.1l6-6C34.5 3.3 29.8 1 24 1 14.6 1 6.7 6.8 3.3 15.2l7.1 5.5C12.3 14 17.6 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4H24v7.6h12.5c-.3 1.9-1.9 4.8-5.3 6.7l8.2 6.3c4.8-4.4 6.7-10.9 6.7-16.6z"/>
            <path fill="#FBBC05" d="M10.4 28.7c-.6-1.9-.6-3.9 0-5.8l-7.1-5.5C1.2 20.6 0 24.2 0 28s1.2 7.4 3.3 10.6l7.1-5.5z"/>
            <path fill="#34A853" d="M24 47c5.8 0 10.7-1.9 14.3-5.1l-8.2-6.3c-2.2 1.5-5.1 2.6-6.1 2.6-6.4 0-11.7-4.5-13.6-10.7l-7.1 5.5C6.7 41.2 14.6 47 24 47z"/>
          </svg>

          {loading ? "Entrando..." : "Continuar con Google"}
        </button>

        {/* Footer */}
        <p className="text-[11px] text-gray-400 text-center mt-8">
          © {new Date().getFullYear()} Asia Robótica
        </p>
      </div>
    </div>
  );
}
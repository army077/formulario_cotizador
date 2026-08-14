import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { auth, googleProvider } from "../lib/firebase";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { api } from "../lib/api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [vendedor, setVendedor] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setLoading(true);

      if (!u) {
        setUser(null);
        setVendedor(null);
        setRole(null);
        setLoading(false);
        return;
      }

      try {
        await u.getIdToken(true);

        // Obtener rol desde la tabla usuarios
        let meData = null;
        try {
          const { data } = await api.get("/auth/me");
          meData = data;
        } catch (err) {
          console.warn("No se pudo obtener /auth/me:", err?.response?.status);
        }

        // Obtener info de vendedor (opcional; admins pueden no estar en vendedores_folios)
        let vendedorData = null;
        try {
          const { data } = await api.get("/auth/me-vendedor");
          vendedorData = data;
        } catch {
          console.warn("Usuario no encontrado en vendedores_folios (puede ser admin u otro rol)");
        }

        setUser({
          uid: u.uid,
          email: u.email,
          photo: u.photoURL,
          displayName: u.displayName,
        });

        setRole(meData?.role ?? null);

        if (vendedorData) {
          setVendedor({
            id: vendedorData.id,
            codigo: vendedorData.vendedor_codigo,
            nombre: vendedorData.nombre_completo,
            region: vendedorData.region,
            folderId: vendedorData.folder_id,
            telefono: vendedorData.telefono,
            correoBlade: vendedorData.correo_blade,
            ultimoFolio: vendedorData.ultimo_folio_usado,
            dataCrmId: vendedorData.datacrm_id,
            dataCrmUsername: vendedorData.datacrm_username,
          });
        }
      } catch (err) {
        console.error("Error en autenticación:", err);
        setUser(null);
        setVendedor(null);
        setRole(null);
      }

      setLoading(false);
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      vendedor,
      role,
      isAdmin: role === "admin",
      loading,
      signInWithGoogle: () => signInWithPopup(auth, googleProvider),
      signOut: () => signOut(auth),
    }),
    [user, vendedor, role, loading]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

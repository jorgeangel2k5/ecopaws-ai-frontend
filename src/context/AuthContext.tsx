import { createContext, useContext, useState, type ReactNode } from "react";
import type { Usuario } from "../types/usuario";

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  esAdmin: boolean;
  iniciarSesion: (datosUsuario: Usuario, nuevoToken: string) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    try {
      const guardado = localStorage.getItem("usuario");
      return guardado ? (JSON.parse(guardado) as Usuario) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token") || null
  );

  const esAdmin = usuario?.role === "admin";

  const iniciarSesion = (datosUsuario: Usuario, nuevoToken: string) => {
    const tokenNormalizado = nuevoToken || null;
    setUsuario(datosUsuario);
    setToken(tokenNormalizado);
    localStorage.setItem("usuario", JSON.stringify(datosUsuario));
    if (tokenNormalizado) {
      localStorage.setItem("token", tokenNormalizado);
    } else {
      localStorage.removeItem("token");
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        esAdmin,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
}
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

interface RutaAdminProps {
  children: ReactNode;
}

export function RutaAdmin({ children }: RutaAdminProps) {
  const { usuario, esAdmin } = useAuth();

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  if (!esAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
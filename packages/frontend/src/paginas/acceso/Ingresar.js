/* eslint-disable react/react-in-jsx-scope */
/**
 * PANTALLA Ingresar
 * Ruta: /ingresar   ·   Quién la ve: Todas
 * Qué muestra: nada propio. Sin sesión manda al login de Keycloak; con sesión pasa directo a
 * /comprobar-perfil. Mientras tanto se ve el esqueleto de una pantalla.
 * Si llegó desde una ruta privada (?volver=), esa ruta viaja hasta ComprobarPerfil.
 */
import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexto";
import { PageSkeleton } from "../../moleculas";
import sh from "../../plantillas/disposicion.module.css";

export default function Ingresar() {
  const { authenticated, entrar } = useAuth();
  const [params] = useSearchParams();
  const volver = params.get("volver");

  // Sin sesión, a Keycloak
  useEffect(() => {
    if (!authenticated) entrar(volver);
  }, [authenticated, entrar, volver]);

  if (authenticated) {
    const consulta = volver ? `?volver=${encodeURIComponent(volver)}` : "";
    return <Navigate to={`/comprobar-perfil${consulta}`} replace />;
  }

  return (
    <div className={`container ${sh.page}`}>
      <PageSkeleton />
    </div>
  );
}

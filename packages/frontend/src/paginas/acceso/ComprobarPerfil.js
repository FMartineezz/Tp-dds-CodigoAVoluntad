/* eslint-disable react/react-in-jsx-scope */
/**
 * PANTALLA ComprobarPerfil
 * Ruta: /comprobar-perfil   ·   Quién la ve: quien vuelve del login de Keycloak
 * Qué muestra: nada propio, reparte. Sin perfil va al registro; con perfil, a la pantalla
 * de ?volver= o al inicio de su rol. Si /auth/estado falló, un aviso con "Reintentar".
 * No pide nada: el estado del perfil ya lo trajo AuthProvider al arrancar la sesión.
 */
import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Button } from "../../atomos";
import { useAuth } from "../../contexto";
import { Alert, PageSkeleton } from "../../moleculas";
import sh from "../../plantillas/disposicion.module.css";

// Pantalla de inicio de cada rol
const INICIO = { col: "/panel", org: "/org", adm: "/admin" };

/**
 * A dónde mandar a alguien q ya tiene sesión.
 * @param {{ perfilCompletado: boolean, rol: string|null }} sesion lo q da useAuth()
 * @param {string|null} volver ruta q había pedido antes del login
 * @returns {string} la ruta de destino
 */
function destino({ perfilCompletado, rol }, volver) {
  if (!perfilCompletado) return "/registro";
  // solo rutas de este sitio: "//otro.com" sería un salto a otro dominio
  if (volver?.startsWith("/") && !volver.startsWith("//")) return volver;
  return INICIO[rol] ?? "/sin-permiso";
}

export default function ComprobarPerfil() {
  const sesion = useAuth();
  const [params] = useSearchParams();
  const [reintentando, setReintentando] = useState(false);

  /** Vuelve a pedir /auth/estado. Si sale bien, el próximo render ya redirige. */
  const reintentar = async () => {
    setReintentando(true);
    await sesion.recargarPerfil();
    setReintentando(false);
  };

  if (!sesion.authenticated) return <Navigate to="/ingresar" replace />;

  if (reintentando) {
    return (
      <div className={`container ${sh.page}`}>
        <PageSkeleton />
      </div>
    );
  }

  if (sesion.errorDePerfil) {
    return (
      <div className={`container ${sh.page}`}>
        <Alert kind="error" title="No pudimos comprobar tu cuenta">
          Puede ser un problema de conexión. Probá de nuevo en un rato.
        </Alert>
        <div>
          <Button onClick={reintentar}>Reintentar</Button>
        </div>
      </div>
    );
  }

  return <Navigate to={destino(sesion, params.get("volver"))} replace />;
}

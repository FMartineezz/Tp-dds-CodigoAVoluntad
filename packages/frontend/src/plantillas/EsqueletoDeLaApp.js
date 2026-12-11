/* eslint-disable react/react-in-jsx-scope */
import { Link } from "react-router-dom";
import { Logo, Skeleton } from "../atomos";
import { PageSkeleton } from "../moleculas";
import { Navbar } from "../organismos";
import s from "./LayoutPrincipal.module.css";

/**
 * Lo q se ve mientras Keycloak confirma la sesión: la barra de arriba con el logo y el
 * esqueleto de una pantalla. No usa la sesión (todavía no está), x eso no es LayoutPrincipal.
 *
 * USO: en App.js, como <AuthProvider cargando={<EsqueletoDeLaApp />}>.
 */
export function EsqueletoDeLaApp() {
  return (
    <div>
      {/* en lugar del botón Ingresar o el menú de la cuenta, q dependen de la sesión */}
      <Navbar logo={<Logo as={Link} to="/" />} actions={<div className={s.accionesCargando}><Skeleton height="2.75rem" /></div>} />
      <main id="contenido" className="container">
        <div className={s.paginaCargando}>
          <PageSkeleton />
        </div>
      </main>
    </div>
  );
}

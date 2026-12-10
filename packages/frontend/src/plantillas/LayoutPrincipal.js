/* eslint-disable react/react-in-jsx-scope */
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Button, Logo, NavItem } from "../atomos";
import { BottomNav, Campana, Footer, MenuUsuario, Navbar, ToggleAccesibilidad } from "../organismos";
import { useAuth } from "../contexto";
import { obtenerCantidadNoLeidos } from "../api/mensajes.js";
import { usePreferenciasDeLaCuenta } from "../hooks";
import { ENLACES_PIE, MENUS, destinosMovil } from "./menus.js";
import s from "./LayoutPrincipal.module.css";

export function LayoutPrincipal() {
  const { rol, id } = useAuth();
  const { pathname } = useLocation();
  const [noLeidos, setNoLeidos] = useState(0);
  const menu = MENUS[rol];
  // Con sesión, las preferencias de accesibilidad guardadas en la cuenta pisan las del navegador
  usePreferenciasDeLaCuenta();

  // Cada pantalla nueva arranca arriba de todo. Si no, al tocar un enlace del pie la
  // pantalla siguiente aparece scrolleada hasta abajo y parece vacía.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!rol || !id) {
      setNoLeidos(0);
      return undefined;
    }

    let activo = true;
    const actualizar = () => {
      obtenerCantidadNoLeidos(rol, id)
        .then((cantidad) => activo && setNoLeidos(cantidad))
        .catch(() => {});
    };

    actualizar();
    window.addEventListener("cav-mensajes-actualizados", actualizar);
    return () => {
      activo = false;
      window.removeEventListener("cav-mensajes-actualizados", actualizar);
    };
  }, [rol, id, pathname]);

  return (
    <div className={rol ? s.conBarraInferior : undefined}>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <Navbar
        logo={<Logo as={Link} to="/" />}
        actions={
          <>
            {/* Con sesión, las opciones de accesibilidad están en «Mi cuenta» */}
            {!rol && <ToggleAccesibilidad />}
            {rol ? (
              <>
                {/* El admin no tiene notificaciones: sin campana */}
                {rol !== "adm" && <Campana />}
                <MenuUsuario />
              </>
            ) : (
              <Button as={Link} to="/ingresar" variant="secondary">
                Ingresar
              </Button>
            )}
          </>
        }
      >
        {menu.map(([to, label, end]) => (
          <NavItem key={to} as={NavLink} to={to} end={end}>
            {label}
            {label === "Mensajes" && rol && noLeidos > 0 && (
              <>
                <span className={s.badge} aria-hidden="true">
                  {noLeidos}
                </span>
                <span className="sr-only"> ({noLeidos} sin leer)</span>
              </>
            )}
          </NavItem>
        ))}
      </Navbar>

      <main id="contenido" data-area={rol ? "app" : undefined}>
        <Outlet />
      </main>

      <Footer enlaces={ENLACES_PIE} />
      {rol && <BottomNav items={destinosMovil(rol, noLeidos)} />}
    </div>
  );
}

/* eslint-disable react/react-in-jsx-scope */
/**
 * Botón de accesibilidad del Navbar con su menú de mejoras. Solo sin sesión: con sesión
 * se llega a las mismas opciones desde «Mi cuenta» → /accesibilidad.
 *
 * USO: <ToggleAccesibilidad />
 * Cómo se comporta:
 *   · Primer clic (nada activado): prende todas las mejoras y abre el menú.
 *   · Clics siguientes: abren y cierran el menú, sin tocar lo elegido.
 *   · Escape o clic afuera cierran el menú; Escape devuelve el foco al botón.
 * Para apagar todo: «Deseleccionar todas» dentro del menú (o en la pantalla /accesibilidad).
 */
import { useId, useRef } from 'react';
import { useAccesibilidad } from '../../contexto';
import { useDisclosure } from '../../hooks';
import { cx } from '../../utilidades/cx.js';
import icono from '../../assets/accesibilidad.svg';
import { ListaDeAccesibilidad } from './ListaDeAccesibilidad.js';
import s from './ToggleAccesibilidad.module.css';

export function ToggleAccesibilidad() {
  const { algunaActiva, activarTodas } = useAccesibilidad();
  const { open, setOpen, ref } = useDisclosure();
  const botonRef = useRef(null);
  const menuId = useId();

  /** Abre o cierra el menú; si todavía no había nada prendido, prende todo. */
  function alApretar() {
    if (!open && !algunaActiva) activarTodas();
    setOpen(!open);
  }

  /** Con Escape el menú se cierra (useDisclosure) y el foco vuelve al botón. */
  function alTecla(evento) {
    if (evento.key === 'Escape') botonRef.current?.focus();
  }

  return (
    <div className={s.desplegable} ref={ref} onKeyDown={alTecla}>
      <button
        ref={botonRef}
        type="button"
        className={cx(s.boton, algunaActiva && s.activo)}
        aria-label={algunaActiva ? 'Accesibilidad (mejoras activadas)' : 'Accesibilidad'}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={alApretar}
      >
        <img src={icono} alt="" width="34" height="34" />
      </button>

      {open && (
        <div id={menuId} className={s.menu}>
          <ListaDeAccesibilidad />
        </div>
      )}
    </div>
  );
}

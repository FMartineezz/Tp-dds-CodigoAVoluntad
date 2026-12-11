/* eslint-disable react/react-in-jsx-scope */
/**
 * Botón de accesibilidad del Navbar con su menú de mejoras. Solo sin sesión: con sesión
 * se llega a las mismas opciones desde «Mi cuenta» → /accesibilidad.
 *
 * USO: <ToggleAccesibilidad />
 * Cómo se comporta:
 *   · Clic en el botón: abre o cierra el menú, sin activar ni modificar ninguna mejora.
 *   · Cada mejora se activa o desactiva explícitamente con su casilla o con «Seleccionar todas».
 *   · Escape o clic afuera cierran el menú; Escape devuelve el foco al botón.
 */
import { useId, useRef } from 'react';
import { useAccesibilidad } from '../../contexto';
import { useDisclosure } from '../../hooks';
import { cx } from '../../utilidades/cx.js';
import icono from '../../assets/accesibilidad.svg';
import { ListaDeAccesibilidad } from './ListaDeAccesibilidad.js';
import s from './ToggleAccesibilidad.module.css';

export function ToggleAccesibilidad() {
  const { algunaActiva } = useAccesibilidad();
  const { open, setOpen, ref } = useDisclosure();
  const botonRef = useRef(null);
  const menuId = useId();

  /** Abre o cierra el menú sin modificar las mejoras elegidas. */
  function alApretar() {
    setOpen((abierto) => !abierto);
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
          <ListaDeAccesibilidad compacta />
        </div>
      )}
    </div>
  );
}

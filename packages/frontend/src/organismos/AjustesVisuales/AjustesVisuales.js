/* eslint-disable react/react-in-jsx-scope */
/**
 * Menú desplegable «Ajustes visuales» para elegir el perfil de visión
 * (Estándar, Protanopía, Deuteranopía, Tritanopía).
 *
 * USO: <AjustesVisuales /> (en el Navbar, alineado a la derecha)
 *      <AjustesVisuales alinear="izq" /> (dentro de una página, alineado a la izquierda)
 *
 * Las mejoras de accesibilidad (texturas, bordes, íconos y cantidades) están
 * siempre activas en todos los perfiles; este menú solo controla el perfil de visión.
 */
import { useId, useRef } from 'react';
import { Icon } from '../../atomos';
import { useVision } from '../../contexto';
import { useDisclosure } from '../../hooks';
import { cx } from '../../utilidades/cx.js';
import s from './AjustesVisuales.module.css';

export function AjustesVisuales({ alinear = 'der' }) {
  const { vision, setVision, perfiles } = useVision();
  const { open, setOpen, ref } = useDisclosure();
  const botonRef = useRef(null);
  const opcionesRef = useRef([]);
  const panelId = useId();
  const tituloId = useId();

  function alTeclaEnPanel(evento) {
    const total = perfiles.length;
    const actual = opcionesRef.current.indexOf(document.activeElement);

    if (evento.key === 'Escape') {
      evento.preventDefault();
      setOpen(false);
      botonRef.current?.focus();
    } else if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') {
      evento.preventDefault();
      const siguiente = actual === -1 ? 0 : (actual + 1) % total;
      opcionesRef.current[siguiente]?.focus();
    } else if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') {
      evento.preventDefault();
      const anterior = actual === -1 ? total - 1 : (actual - 1 + total) % total;
      opcionesRef.current[anterior]?.focus();
    } else if (evento.key === 'Home') {
      evento.preventDefault();
      opcionesRef.current[0]?.focus();
    } else if (evento.key === 'End') {
      evento.preventDefault();
      opcionesRef.current[total - 1]?.focus();
    }
  }

  return (
    <div className={s.desplegable} ref={ref}>
      <button
        ref={botonRef}
        type="button"
        className={s.boton}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        onClick={() => setOpen((abierto) => !abierto)}
      >
        <Icon name="ojo" size={15} />
        <span>Ajustes visuales</span>
        <Icon name="chevron-abajo" size={10} />
      </button>

      {open && (
        <div
          id={panelId}
          className={cx(s.panel, alinear === 'izq' && s.panelIzq)}
          onKeyDown={alTeclaEnPanel}
        >
          <p id={tituloId} className={s.titulo}>
            Perfil de visión
          </p>
          <div role="radiogroup" aria-labelledby={tituloId} className={s.lista}>
            {perfiles.map((perfil, indice) => {
              const activo = vision === perfil.id;
              return (
                <button
                  key={perfil.id}
                  ref={(el) => {
                    opcionesRef.current[indice] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  className={cx(s.opcion, activo && s.activa)}
                  onClick={() => setVision(perfil.id)}
                >
                  <span className={s.opcionTexto}>
                    <span className={s.opcionNombre}>{perfil.nombre}</span>
                    <span className={s.opcionDesc}>{perfil.descripcion}</span>
                  </span>
                  <span className={cx(s.marca, activo && s.marcaActiva)} aria-hidden="true">
                    {activo && <Icon name="check" size={11} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

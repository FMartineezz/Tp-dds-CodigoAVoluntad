/* eslint-disable react/react-in-jsx-scope */
/**
 * Menú desplegable «Ajustes visuales» con dos controles independientes:
 *   1. Perfil de visión: Estándar, Protanopía (simulación activa), Deuteranopía y Tritanopía (pendientes).
 *   2. Refuerzo visual: Patrones y etiquetas (activo por defecto, independiente del perfil).
 *
 * USO: <AjustesVisuales /> (en el Navbar, alineado a la derecha)
 *      <AjustesVisuales alinear="izq" /> (dentro de una página, alineado a la izquierda)
 */
import { useId, useRef } from 'react';
import { Icon } from '../../atomos';
import { useVision } from '../../contexto';
import { useDisclosure } from '../../hooks';
import { cx } from '../../utilidades/cx.js';
import s from './AjustesVisuales.module.css';

export function AjustesVisuales({ alinear = 'der' }) {
  const { vision, setVision, patron, togglePatron, perfiles } = useVision();
  const { open, setOpen, ref } = useDisclosure();
  const botonRef = useRef(null);
  const opcionesRef = useRef([]);
  const panelId = useId();
  const tituloVisionId = useId();
  const tituloRefuerzoId = useId();

  function alTeclaEnPanel(evento) {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      setOpen(false);
      botonRef.current?.focus();
    }
  }

  function alTeclaEnRadios(evento) {
    const habilitados = opcionesRef.current.filter((el) => el && !el.disabled);
    const total = habilitados.length;
    if (total === 0) return;
    const actual = habilitados.indexOf(document.activeElement);

    if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') {
      evento.preventDefault();
      const siguiente = actual === -1 ? 0 : (actual + 1) % total;
      habilitados[siguiente]?.focus();
    } else if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') {
      evento.preventDefault();
      const anterior = actual === -1 ? total - 1 : (actual - 1 + total) % total;
      habilitados[anterior]?.focus();
    } else if (evento.key === 'Home') {
      evento.preventDefault();
      habilitados[0]?.focus();
    } else if (evento.key === 'End') {
      evento.preventDefault();
      habilitados[total - 1]?.focus();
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
          <div className={s.bloque}>
            <p id={tituloVisionId} className={s.titulo}>
              Perfil de visión
            </p>
            <div
              role="radiogroup"
              aria-labelledby={tituloVisionId}
              className={s.lista}
              onKeyDown={alTeclaEnRadios}
            >
              {perfiles.map((perfil, indice) => {
                const activo = vision === perfil.id;
                const pendiente = !perfil.disponible;
                return (
                  <button
                    key={perfil.id}
                    ref={(el) => {
                      opcionesRef.current[indice] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={activo}
                    aria-disabled={pendiente || undefined}
                    disabled={pendiente}
                    className={cx(
                      s.opcion,
                      activo && s.activa,
                      pendiente && s.pendiente
                    )}
                    onClick={() => setVision(perfil.id)}
                  >
                    <span className={s.opcionTexto}>
                      <span className={s.opcionCabecera}>
                        <span className={s.opcionNombre}>{perfil.nombre}</span>
                        {pendiente && <span className={s.etiquetaPendiente}>Pendiente</span>}
                      </span>
                      <span className={s.opcionDesc}>{perfil.descripcion}</span>
                    </span>
                    {!pendiente && (
                      <span className={cx(s.marca, activo && s.marcaActiva)} aria-hidden="true">
                        {activo && <Icon name="check" size={11} />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={s.separador}>
            <p id={tituloRefuerzoId} className={s.titulo}>
              Refuerzo visual
            </p>
            <button
              type="button"
              role="switch"
              aria-checked={patron}
              aria-describedby={tituloRefuerzoId}
              className={cx(s.opcion, patron && s.activa)}
              onClick={togglePatron}
            >
              <span className={s.opcionTexto}>
                <span className={s.opcionNombre}>Patrones y etiquetas</span>
                <span className={s.opcionDesc}>
                  Texturas, cantidades, bordes e íconos diferenciadores
                </span>
              </span>
              <span
                className={cx(s.interruptor, patron && s.interruptorActivo)}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* eslint-disable react/react-in-jsx-scope */
/**
 * Casillas para prender o apagar cada mejora de accesibilidad, más "Seleccionar todas" arriba.
 *
 * USO: <ListaDeAccesibilidad compacta />  (menú del toggle: cada casilla se aplica al instante)
 *      <ListaDeAccesibilidad activas={borrador} alCambiar={setBorrador} enColumnas />
 *        (pantalla /accesibilidad: las casillas editan un borrador que se aplica al guardar)
 * Sin `activas`, usa y cambia el estado compartido (useAccesibilidad).
 */
import { useEffect, useRef } from 'react';
import { Checkbox } from '../../atomos';
import { useAccesibilidad } from '../../contexto';
import { cx } from '../../utilidades/cx.js';
import s from './ListaDeAccesibilidad.module.css';

export function ListaDeAccesibilidad({
  titulo = 'Mejoras de accesibilidad',
  activas,
  alCambiar,
  enColumnas = false,
  compacta = false,
}) {
  const compartido = useAccesibilidad();
  const todasRef = useRef(null);
  // Con `activas` la lista es "controlada" por quien la usa; si no, edita el estado compartido
  const elegidas = activas ?? compartido.activas;
  const cambiar = activas ? alCambiar : compartido.elegir;

  const ids = compartido.opciones.map((opcion) => opcion.id);
  const todasActivas = elegidas.length === ids.length;
  const algunaActiva = elegidas.length > 0;

  // "a medias" cuando hay algunas prendidas y otras no
  useEffect(() => {
    if (todasRef.current) {
      todasRef.current.indeterminate = algunaActiva && !todasActivas;
    }
  }, [algunaActiva, todasActivas]);

  /** Prende o apaga una mejora independiente. */
  const alternar = (id) =>
    cambiar(elegidas.includes(id) ? elegidas.filter((otra) => otra !== id) : [...elegidas, id]);

  return (
    <fieldset className={cx(s.lista, compacta && s.compacta)}>
      <legend className={s.titulo}>{titulo}</legend>
      <Checkbox
        ref={todasRef}
        checked={todasActivas}
        onChange={() => cambiar(todasActivas ? [] : ids)}
      >
        <b>{todasActivas ? 'Deseleccionar todas' : 'Seleccionar todas'}</b>
      </Checkbox>
      <div className={cx(s.opciones, enColumnas && s.enColumnas)}>
        {compartido.opciones.map((opcion) => (
          <Checkbox key={opcion.id} checked={elegidas.includes(opcion.id)} onChange={() => alternar(opcion.id)}>
            <span className={s.nombre}>{opcion.nombre}</span>
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}

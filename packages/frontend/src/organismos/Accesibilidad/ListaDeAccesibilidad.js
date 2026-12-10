/* eslint-disable react/react-in-jsx-scope */
/**
 * Casillas para prender o apagar cada mejora de accesibilidad, más «Todas» arriba.
 *
 * USO: <ListaDeAccesibilidad />  (menú del toggle: cada casilla se aplica al instante)
 *      <ListaDeAccesibilidad activas={borrador} alCambiar={setBorrador} enColumnas />
 *        (pantalla /accesibilidad: las casillas editan un borrador que se aplica al guardar)
 * Sin `activas`, usa y cambia el estado compartido (useAccesibilidad).
 */
import { Checkbox } from '../../atomos';
import { useAccesibilidad } from '../../contexto';
import s from './ListaDeAccesibilidad.module.css';

export function ListaDeAccesibilidad({ titulo = 'Mejoras de accesibilidad', activas, alCambiar, enColumnas = false }) {
  const compartido = useAccesibilidad();
  // Con `activas` la lista es «controlada» por quien la usa; si no, edita el estado compartido
  const elegidas = activas ?? compartido.activas;
  const cambiar = activas ? alCambiar : compartido.elegir;

  const ids = compartido.opciones.map((opcion) => opcion.id);
  const todasActivas = elegidas.length === ids.length;
  const algunaActiva = elegidas.length > 0;

  /** Prende o apaga una mejora. */
  const alternar = (id) =>
    cambiar(elegidas.includes(id) ? elegidas.filter((otra) => otra !== id) : [...elegidas, id]);

  return (
    <fieldset className={s.lista}>
      <legend className={s.titulo}>{titulo}</legend>
      <Checkbox
        checked={todasActivas}
        // «a medias» cuando hay algunas prendidas y otras no
        ref={(casilla) => casilla && (casilla.indeterminate = algunaActiva && !todasActivas)}
        onChange={() => cambiar(todasActivas ? [] : ids)}
      >
        <b>{todasActivas ? 'Deseleccionar todas' : 'Seleccionar todas'}</b>
      </Checkbox>
      <div className={enColumnas ? `${s.opciones} ${s.enColumnas}` : s.opciones}>
        {compartido.opciones.map((opcion) => (
          <Checkbox key={opcion.id} checked={elegidas.includes(opcion.id)} onChange={() => alternar(opcion.id)}>
            <span className={s.nombre}>{opcion.nombre}</span>
            <span className={s.descripcion}>{opcion.descripcion}</span>
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}

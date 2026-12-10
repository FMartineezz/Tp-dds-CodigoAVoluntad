/* eslint-disable react/react-in-jsx-scope */
/**
 * Casillas para prender o apagar cada mejora de accesibilidad, más «Todas» arriba.
 *
 * USO: <ListaDeAccesibilidad />                                   (toggle y página de Accesibilidad)
 *      <ListaDeAccesibilidad titulo="Opciones de accesibilidad" />  (menú «Mi cuenta»)
 * El estado es compartido (useAccesibilidad): lo que tildás acá se ve en las otras listas.
 */
import { Checkbox } from '../../atomos';
import { useAccesibilidad } from '../../contexto';
import s from './ListaDeAccesibilidad.module.css';

export function ListaDeAccesibilidad({ titulo = 'Mejoras de accesibilidad' }) {
  const { opciones, estaActiva, alternar, alternarTodas, todasActivas, algunaActiva } =
    useAccesibilidad();

  return (
    <fieldset className={s.lista}>
      <legend className={s.titulo}>{titulo}</legend>
      <Checkbox
        checked={todasActivas}
        // «a medias» cuando hay algunas prendidas y otras no
        ref={(casilla) => casilla && (casilla.indeterminate = algunaActiva && !todasActivas)}
        onChange={alternarTodas}
      >
        <b>{todasActivas ? 'Deseleccionar todas' : 'Seleccionar todas'}</b>
      </Checkbox>
      <div className={s.opciones}>
        {opciones.map((opcion) => (
          <Checkbox key={opcion.id} checked={estaActiva(opcion.id)} onChange={() => alternar(opcion.id)}>
            <span className={s.nombre}>{opcion.nombre}</span>
            <span className={s.descripcion}>{opcion.descripcion}</span>
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}

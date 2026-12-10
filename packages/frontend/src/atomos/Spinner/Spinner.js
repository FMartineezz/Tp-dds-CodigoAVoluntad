/**
 * Indicador de carga circular.
 *
 * USO: <Spinner label="Cargando" />  |  inline para usarlo dentro de un botón.
 * SI LO CAMBIÁS O SACÁS: Button lo usa cuando loading={true}.
 */
import estilos from './Spinner.module.css';

export default function Spinner({ label = 'Cargando', inline = false }) {
  return (
    <span role="status" className={inline ? estilos.inline : estilos.block}>
      <span className={estilos.ring} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

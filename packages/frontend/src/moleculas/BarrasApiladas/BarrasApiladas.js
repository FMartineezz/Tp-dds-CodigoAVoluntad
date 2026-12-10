/**
 * Gráfico de barras apiladas: cada barra se parte según cómo terminaron las postulaciones
 * (aceptadas, pendientes y rechazadas). Es una lista, así el lector de pantalla la lee bien.
 *
 * USO: <BarrasApiladas titulo="…" datos={[{ etiqueta, aceptadas, pendientes, rechazadas }]} />
 * Todas las barras usan la misma escala: la más larga es la de más postulaciones.
 */
import estilos from './BarrasApiladas.module.css';

// Los tramos de cada barra, en orden: clave del dato, texto y clase de color.
const TRAMOS = [
  { clave: 'aceptadas', texto: 'Aceptadas', clase: estilos.aceptadas },
  { clave: 'pendientes', texto: 'Pendientes', clase: estilos.pendientes },
  { clave: 'rechazadas', texto: 'Rechazadas', clase: estilos.rechazadas },
];

const totalDe = (fila) => fila.aceptadas + fila.pendientes + fila.rechazadas;

export function BarrasApiladas({ titulo, datos }) {
  const maximo = Math.max(1, ...datos.map(totalDe));

  return (
    <figure className={estilos.grafico}>
      <figcaption>{titulo}</figcaption>
      <ul>
        {datos.map((fila) => (
          <li key={fila.etiqueta}>
            <span className={estilos.etiqueta}>{fila.etiqueta}</span>
            <span className={estilos.barra} aria-hidden="true">
              {TRAMOS.filter((tramo) => fila[tramo.clave] > 0).map((tramo) => (
                <span
                  key={tramo.clave}
                  className={tramo.clase}
                  style={{ width: `${(fila[tramo.clave] / maximo) * 100}%` }}
                />
              ))}
            </span>
            <b>{totalDe(fila)}</b>
            {/* Lo que el gráfico muestra con colores, dicho en palabras */}
            <span className="sr-only">
              postulaciones: {fila.aceptadas} aceptadas, {fila.pendientes} pendientes y{' '}
              {fila.rechazadas} rechazadas
            </span>
          </li>
        ))}
      </ul>
      <p className={estilos.leyenda} aria-hidden="true">
        {TRAMOS.map((tramo) => (
          <span key={tramo.clave}>
            <i className={tramo.clase} />
            {tramo.texto}
          </span>
        ))}
      </p>
    </figure>
  );
}

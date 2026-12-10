/**
 * Gráfico de barras horizontales accesible (es una lista).
 *
 * USO: titulo, datos=[[etiqueta, valor]], unidad (lo lee el lector de pantalla).
 * SI LO CAMBIÁS O SACÁS: Para gráficos más complejos reemplazá por una biblioteca, pero mantené una alternativa en texto.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Una barra más: una fila más en el array datos.
 */
import estilos from "./Barras.module.css";

export function Barras({ titulo, datos, unidad }) {
  const max = Math.max(1, ...datos.map((dato) => dato[1]));
  return (
    <figure className={estilos.grafico}>
      <figcaption>{titulo}</figcaption>
      <ul>
        {datos.map(([etiqueta, valor]) => (
          <li key={etiqueta}>
            <span className={estilos.etiqueta}>{etiqueta}</span>
            <span className={estilos.barra} aria-hidden="true">
              <span style={{ width: `${(valor / max) * 100}%` }} />
            </span>
            <b>
              {valor}
              <span className="sr-only"> {unidad}</span>
            </b>
          </li>
        ))}
      </ul>
    </figure>
  );
}

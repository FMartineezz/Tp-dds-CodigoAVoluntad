/**
 * Grilla responsive de tarjetas del MISMO alto (cada hijo se envuelve en un <li>).
 *
 * USO: <Grid>{items.map(proyecto => <ProyectoCard key={proyecto.id} proyecto={proyecto}/>)}</Grid>
 * SI LO CAMBIÁS O SACÁS: Si cambiás minmax(24rem…) cambia cuántas tarjetas entran por fila.
 */
import estilos from './Grid.module.css';

export function Grid({ children }) {
  return <ul className={estilos.grid}>{[].concat(children).flat().map((hijo, indice) => <li key={hijo?.key ?? indice}>{hijo}</li>)}</ul>;
}

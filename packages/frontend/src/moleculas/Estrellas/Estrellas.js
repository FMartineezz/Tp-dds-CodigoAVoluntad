/**
 * Puntaje de 1 a 5 con estrellas (valoraciones).
 *
 * USO: <Estrellas valor={4} />
 * SI LO CAMBIÁS O SACÁS: Lleva aria-label "4 de 5".
 */
import { Icon } from '../../atomos';
import estilos from './Estrellas.module.css';

export function Estrellas({ valor }) {
  return (
    <span className={estilos.estrellas} role="img" aria-label={`${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((numero) => <Icon key={numero} name="estrella" size={16} />).map((estrella, indice) => <span key={indice} className={indice < valor ? estilos.llena : estilos.vacia}>{estrella}</span>)}
    </span>
  );
}

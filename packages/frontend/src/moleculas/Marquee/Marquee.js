/**
 * Cinta negra inclinada con textos que se desplazan.
 *
 * USO: <Marquee items={['React','Node']} />
 * SI LO CAMBIÁS O SACÁS: Con 'reducir movimiento' queda quieta. Es decorativa.
 */
import estilos from './Marquee.module.css';

export default function Marquee({ items, label = 'Habilidades que buscamos' }) {
  const lista = items.map((texto, indice) => (
    <span key={texto} className={estilos.item}>
      {texto}
      <i aria-hidden="true" className={indice % 3 === 2 ? estilos.accent : undefined}>✺</i>
    </span>
  ));
  return (
    <div className={estilos.clip}>
      <div className={estilos.strip} role="group" aria-label={label}>
        <div className={estilos.track}>
          <span>{lista}</span>
          <span aria-hidden="true">{lista}</span>
        </div>
      </div>
    </div>
  );
}

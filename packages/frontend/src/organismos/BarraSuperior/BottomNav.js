/* BottomNav: ver el comentario de Campana.js (mismas piezas, mismo CSS). */
import { NavLink } from 'react-router-dom';
import { Icon } from '../../atomos';
import estilos from './BarraSuperior.module.css';

export function BottomNav({ items }) {
  return (
    <nav className={estilos.barraInferior} aria-label="Principal">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => (isActive ? estilos.activo : undefined)}>
          <span className={estilos.icono}><Icon name={it.icon} size={20} />{it.badge > 0 && <span className={estilos.contador} aria-hidden="true">{it.badge}</span>}</span>
          <span>{it.label}</span>
          {it.badge > 0 && <span className="sr-only">{it.badge} sin leer</span>}
        </NavLink>
      ))}
    </nav>
  );
}

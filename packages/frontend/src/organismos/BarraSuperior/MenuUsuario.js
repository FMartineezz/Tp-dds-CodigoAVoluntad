/* MenuUsuario: ver el comentario de Campana.js (mismas piezas, mismo CSS).
   Abajo lleva las opciones de accesibilidad: las mismas casillas que el toggle. */
import { useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../atomos';
import { useAuth } from '../../contexto';
import { useDisclosure } from '../../hooks';
import { ListaDeAccesibilidad } from '../Accesibilidad/ListaDeAccesibilidad.js';
import s from './BarraSuperior.module.css';

export function MenuUsuario() {
  const { rol, salir } = useAuth();
  const nav = useNavigate();
  const { open, setOpen, ref } = useDisclosure();
  const id = useId();
  return (
    <div className={s.desplegable} ref={ref}>
      <button type="button" className={`${s.boton} ${s.texto}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <Icon name="usuario" size={16} /> Mi cuenta <Icon name="chevron-abajo" size={10} />
      </button>
      {open && (
        <ul id={id} className={`${s.panel} ${s.menu} ${s.menuConAccesibilidad}`}>
          {/* El admin no tiene perfil: no es una cuenta del backend */}
          {rol !== 'adm' && (
            <li><Link to={rol === 'org' ? '/org/perfil' : '/panel/perfil'} onClick={() => setOpen(false)}>Mi perfil</Link></li>
          )}
          <li className={s.seccionAccesibilidad}><ListaDeAccesibilidad titulo="Opciones de accesibilidad" /></li>
          <li><button type="button" onClick={() => { setOpen(false); salir(); nav('/'); }}>Salir</button></li>
        </ul>
      )}
    </div>
  );
}

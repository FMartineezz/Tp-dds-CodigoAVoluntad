/* MenuUsuario: ver el comentario de Campana.js (mismas piezas, mismo CSS). */
import { useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../atomos';
import { useAuth } from '../../contexto';
import { useDisclosure } from '../../hooks';
import estilos from './BarraSuperior.module.css';

export function MenuUsuario() {
  const { rol, salir, dalt, toggleDalt } = useAuth();
  const nav = useNavigate();
  const { open, setOpen, ref } = useDisclosure();
  const id = useId();
  return (
    <div className={estilos.desplegable} ref={ref}>
      <button type="button" className={`${estilos.boton} ${estilos.texto}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((abierto) => !abierto)}>
        <Icon name="usuario" size={16} /> Mi cuenta <Icon name="chevron-abajo" size={10} />
      </button>
      {open && (
        <ul id={id} className={`${estilos.panel} ${estilos.menu}`}>
          {/* El admin no tiene perfil: no es una cuenta del backend */}
          {rol !== 'adm' && (
            <li><Link to={rol === 'org' ? '/org/perfil' : '/panel/perfil'} onClick={() => setOpen(false)}>Mi perfil</Link></li>
          )}
          <li>
            <button type="button" role="switch" aria-checked={dalt} onClick={toggleDalt}>
              Modo daltónico <span className={`${estilos.interruptor} ${dalt ? estilos.encendido : ''}`} aria-hidden="true" />
            </button>
          </li>
          <li><button type="button" onClick={() => { setOpen(false); salir(); nav('/'); }}>Salir</button></li>
        </ul>
      )}
    </div>
  );
}

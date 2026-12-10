/**
 * Pestañas reales: tablist + tab + tabpanel, con flechas del teclado.
 *
 * USO: tabs=[{id,label}], value, onChange. El contenido de la pestaña activa va como children.
 * SI LO CAMBIÁS O SACÁS: No uses <a> en lugar de botones: perdería el comportamiento accesible.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Pestaña nueva: agregá {id:'x', label:'Texto'} al array tabs de la pantalla y un bloque {tab==='x' && …} en el contenido.
 */
import { useId } from 'react';
import estilos from './Tabs.module.css';

export function Tabs({ tabs, value, onChange, children }) {
  const id = useId();
  const onKey = (evento, indice) => {
    const siguiente = evento.key === 'ArrowRight' ? indice + 1 : evento.key === 'ArrowLeft' ? indice - 1 : null;
    if (siguiente === null) return;
    const pestana = tabs[(siguiente + tabs.length) % tabs.length];
    onChange(pestana.id);
    document.getElementById(`${id}-${pestana.id}`)?.focus();
  };
  return (
    <div>
      <div role="tablist" className={estilos.tabs}>
        {tabs.map((pestana, indice) => (
          <button key={pestana.id} id={`${id}-${pestana.id}`} role="tab" type="button" aria-selected={value === pestana.id} aria-controls={`${id}-p`} tabIndex={value === pestana.id ? 0 : -1} onClick={() => onChange(pestana.id)} onKeyDown={(evento) => onKey(evento, indice)}>
            {pestana.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-p`} aria-labelledby={`${id}-${value}`} className={estilos.panel}>{children}</div>
    </div>
  );
}

/**
 * Barra de navegación. En móvil se colapsa detrás del botón «Menú».
 *
 * USO: logo (slot), actions (slot, va a la derecha), children = los <NavItem/> del centro.
 * SI LO CAMBIÁS O SACÁS: Layout en 3 columnas: logo | menú centrado | acciones. Si cambiás grid-template-columns en Navbar.module.css se mueve todo.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Un ítem de menú más: agregá una fila en plantillas/menus.js (NO acá).
 *   Un botón más a la derecha: ponelo dentro de actions={…} en plantillas/LayoutPrincipal.js.
 */
import { Children, useId, useState } from 'react';
import estilos from './Navbar.module.css';
import { cx } from '../../utilidades/cx.js';

export default function Navbar({ logo, actions, children }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  return (
    <header className={estilos.bar}>
      <div className={cx('container', estilos.inner)}>
        {logo}
        <button
          type="button"
          className={estilos.toggle}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((abierto) => !abierto)}
        >
          {open ? 'Cerrar' : 'Menú'}
        </button>
        <nav id={menuId} aria-label="Principal" className={cx(estilos.nav, open && estilos.open)}>
          <ul className={estilos.list}>
            {Children.map(children, (hijo) => (
              <li>{hijo}</li>
            ))}
          </ul>
          {actions && <div className={estilos.actions}>{actions}</div>}
        </nav>
      </div>
    </header>
  );
}

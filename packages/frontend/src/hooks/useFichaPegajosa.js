/**
 * Hace que una columna pegajosa (position: sticky) termine alineada con la otra columna
 * al llegar al final de la página.
 *
 * USO: const fichaRef = useFichaPegajosa();   <aside ref={fichaRef} className={s.ficha}>
 *      y en el CSS: top: max(var(--space-5), var(--ficha-top, 0px));
 * POR QUÉ: sticky frena la ficha recién al final de su columna. Si la ficha es corta, la
 * página se termina antes y la ficha queda flotando más arriba que la última tarjeta.
 * Este hook la baja lo justo (--ficha-top) para que, con todo scrolleado, las dos
 * columnas terminen a la misma altura.
 */
import { useEffect, useRef } from 'react';

export function useFichaPegajosa() {
  const ref = useRef(null); // apunta a la ficha

  useEffect(() => {
    /** Calcula dónde va la ficha y se lo pasa al CSS. */
    function acomodar() {
      const ficha = ref.current;
      if (!ficha) return; // todavía está cargando, no acomodar tdvia
      const finDeLasColumnas = ficha.parentElement.getBoundingClientRect().bottom + window.scrollY; // Mido donde termina el contenedor padre (bottom border) para q no se pase mi sticky column
      const restoDeLaPagina = document.documentElement.scrollHeight - finDeLasColumnas; // calculo lo q queda abajo (pie, márgenes)
      const top = window.innerHeight - restoDeLaPagina - ficha.offsetHeight; // pos de dónde va arriba la ficha
      ficha.style.setProperty('--ficha-top', `${top}px`); // se lo paso al CSS
    }

    acomodar(); // la primera vez q carga
    window.addEventListener('resize', acomodar); // por si cambia el alto de la ventana, x si cambia la cuenta
    const observador = new ResizeObserver(acomodar); // si llegan datos nvos o se abre un desplegable
    observador.observe(document.body);
    
    return () => { // Al desmontar sacamos los listeners para no dejar nada colgado
      window.removeEventListener('resize', acomodar);
      observador.disconnect();
    };
  }, []);

  return ref;
}

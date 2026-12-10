/**
 * Cuenta de 0 hasta un número en ~1 segundo (la animación de las cifras de Inicio).
 *
 * USO: const mostrado = useConteo(22);   → 0, 3, 9, … 22
 * Si `final` no es un número (ej. «…» mientras carga) lo devuelve tal cual.
 * Con «reducir movimiento» activado en el sistema, muestra el número final de una.
 */
import { useEffect, useState } from 'react';

const DURACION_MS = 1000;

export function useConteo(final) {
  const esNumero = typeof final === 'number';
  const sinAnimacion =
    typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; // la persona pidió menos animaciones
  const [actual, setActual] = useState(esNumero && !sinAnimacion ? 0 : final); // arranca en 0 si hay q animar

  useEffect(() => {
    if (!esNumero || sinAnimacion) { // no hay q animar, muestro el final y listo
      setActual(final);
      return;
    }
    const inicio = performance.now(); // cuándo arrancó la cuenta
    let cuadro; // id del cuadro pedido, para poder cancelarlo
    /** Avanza la cuenta un cuadro y pide el siguiente hasta llegar al final. */
    function avanzar(ahora) {
      const progreso = Math.min(1, (ahora - inicio) / DURACION_MS); // de 0 a 1 según el tiempo q pasó
      const frenado = 1 - (1 - progreso) ** 3; // arranca rápido y frena al final, como un cuentakilómetros
      setActual(Math.round(final * frenado)); // el número q se ve ahora
      if (progreso < 1) cuadro = requestAnimationFrame(avanzar); // si no terminó, sigue en el próximo cuadro
    }
    cuadro = requestAnimationFrame(avanzar); // arranca la animación
    return () => cancelAnimationFrame(cuadro); // si se va de la página a mitad, cortamos
  }, [final, esNumero, sinAnimacion]);

  return actual;
}

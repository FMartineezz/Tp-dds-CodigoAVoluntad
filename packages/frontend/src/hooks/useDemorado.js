/**
 * Devuelve el valor recién cuando dejó de cambiar por un rato.
 *
 * USO: const busquedaDemorada = useDemorado(busqueda, 300);
 * Sirve para no pedirle al backend en cada tecla: se pide una vez cuando la persona frena
 * de escribir (300 ms). Mientras escribe, devuelve el valor anterior.
 */
import { useEffect, useState } from 'react';

export function useDemorado(valor, milisegundos = 300) {
  const [demorado, setDemorado] = useState(valor); // el valor q se devuelve, con atraso

  useEffect(() => {
    const temporizador = setTimeout(() => setDemorado(valor), milisegundos); // lo actualizo pasado el tiempo
    return () => clearTimeout(temporizador); // si cambia antes, se cancela y arranca de nuevo
  }, [valor, milisegundos]);

  return demorado;
}

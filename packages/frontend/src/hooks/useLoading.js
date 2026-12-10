/**
 * Simula la espera del backend para mostrar skeletons.
 *
 * USO: const cargando = useLoading(550);
 * SI LO CAMBIÁS O SACÁS: Cuando haya API real, reemplazalo por el estado 'loading' de la petición (Axios).
 */
import { useEffect, useState } from 'react';

export function useLoading(ms = 550) {
  const [cargando, setCargando] = useState(true); // arranca cargando
  useEffect(() => {
    const temporizador = setTimeout(() => setCargando(false), ms); // pasado el tiempo, "llegaron" los datos
    return () => clearTimeout(temporizador); // si se va antes, cancelamos
  }, [ms]);
  return cargando;
}

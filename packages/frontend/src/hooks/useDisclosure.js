/**
 * Abrir/cerrar un panel flotante: se cierra con Escape y al hacer clic afuera.
 *
 * USO: const { open, setOpen, ref } = useDisclosure();
 * SI LO CAMBIÁS O SACÁS: Lo usan Campana y MenuUsuario.
 */
import { useEffect, useRef, useState } from 'react';

/** Cierra con Escape y al hacer clic fuera. */
export function useDisclosure() {
  const [open, setOpen] = useState(false); // si el panel está abierto
  const ref = useRef(null); // apunta al panel
  useEffect(() => {
    if (!open) return undefined; // cerrado no hay nada q escuchar
    const fuera = (evento) => ref.current && !ref.current.contains(evento.target) && setOpen(false); // clic fuera del panel → cierra
    const esc = (evento) => evento.key === 'Escape' && setOpen(false); // Escape → cierra
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { // al cerrarse o desmontar sacamos los listeners
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return { open, setOpen, ref };
}

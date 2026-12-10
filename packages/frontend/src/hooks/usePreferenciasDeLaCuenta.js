import { useEffect } from 'react';
import { useAccesibilidad, useAuth } from '../contexto';
import { obtenerPreferenciasAccesibilidad } from '../api/preferencias.js';

/**
 * Al entrar con una cuenta, trae sus preferencias de accesibilidad guardadas y las aplica.
 * Así cada persona ve las suyas en cualquier navegador. Si el pedido falla, queda lo que
 * había en este navegador (no vale la pena cortar la pantalla por esto).
 * Se usa una sola vez, en LayoutPrincipal.
 */
export function usePreferenciasDeLaCuenta() {
  const { rol } = useAuth();
  const { elegir } = useAccesibilidad();

  /** Cada vez que alguien entra (o cambia de cuenta) se traen las suyas. */
  useEffect(() => {
    if (!rol) return undefined;
    let vigente = true;
    obtenerPreferenciasAccesibilidad()
      .then((opciones) => vigente && elegir(opciones))
      .catch(() => {});
    return () => {
      vigente = false;
    };
    // elegir cambia en cada render del provider: solo importa el rol
  }, [rol]);
}

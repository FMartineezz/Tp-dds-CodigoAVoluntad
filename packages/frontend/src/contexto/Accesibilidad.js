/* eslint-disable react/react-in-jsx-scope */
/**
 * Mejoras de accesibilidad que cada persona prende o apaga (texturas, íconos, bordes,
 * menos movimiento y texto más grande).
 *
 * USO: useAccesibilidad() → { opciones, activas, estaActiva, alternar, alternarTodas,
 *                             activarTodas, todasActivas, algunaActiva }
 *
 * Las mejoras elegidas se escriben en <html data-accesibilidad="graficos iconos …">
 * y el CSS (estilos/accesibilidad.css) cuelga de ahí con [data-accesibilidad~='graficos'].
 * Se guardan en localStorage para que sigan al recargar.
 *
 * CÓMO AGREGAR UNA MEJORA:
 *   1) sumala a OPCIONES_DE_ACCESIBILIDAD, 2) escribí sus reglas en accesibilidad.css
 *      bajo :root[data-accesibilidad~='<id>'].
 */
import { createContext, useContext, useEffect, useState } from 'react';

export const CLAVE_ACCESIBILIDAD = 'cav-accesibilidad';

// Cada mejora: id (va en el atributo de <html>), nombre y qué cambia.
export const OPCIONES_DE_ACCESIBILIDAD = [
  { id: 'graficos', nombre: 'Texturas en gráficos', descripcion: 'Rayas, puntos y cantidades en cada tramo' },
  { id: 'iconos', nombre: 'Errores y estados con íconos', descripcion: '⚠ en los campos con error y ◷ ◐ ✓ en cada estado' },
  { id: 'bordes', nombre: 'Bordes distintivos', descripcion: 'Pendiente, rechazado y cerrado con un borde propio' },
  { id: 'animaciones', nombre: 'Reducir animaciones', descripcion: 'Sin cinta en movimiento, transiciones ni scroll suave' },
  { id: 'texto', nombre: 'Texto más grande', descripcion: 'Agranda todo el texto un 25%' },
];

const IDS = OPCIONES_DE_ACCESIBILIDAD.map((opcion) => opcion.id);

/** Lee las mejoras guardadas; si no hay o están rotas, arranca sin ninguna. */
function leerGuardadas() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD) ?? '[]');
    return Array.isArray(guardadas) ? guardadas.filter((id) => IDS.includes(id)) : [];
  } catch {
    return [];
  }
}

/** Escribe las mejoras activas en <html> para que el CSS las aplique. */
function aplicarEnDocumento(activas) {
  document.documentElement.dataset.accesibilidad = activas.join(' ');
}

const AccesibilidadCtx = createContext(null);

/** Guarda qué mejoras están prendidas y las comparte con el toggle y el footer. */
export function AccesibilidadProvider({ children }) {
  const [activas, setActivas] = useState(leerGuardadas);

  /** Cada cambio se refleja en <html> y queda guardado para la próxima visita. */
  useEffect(() => {
    aplicarEnDocumento(activas);
    try {
      localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(activas));
    } catch {
      // sin storage (modo privado): funciona igual, solo no se recuerda
    }
  }, [activas]);

  const todasActivas = activas.length === IDS.length;

  /** Prende o apaga una mejora. */
  const alternar = (id) =>
    setActivas((actuales) =>
      actuales.includes(id) ? actuales.filter((otro) => otro !== id) : [...actuales, id],
    );

  /** Si están todas, las apaga; si no, las prende todas. */
  const alternarTodas = () => setActivas(todasActivas ? [] : IDS);

  /** Prende todas (lo usa el primer clic del toggle). */
  const activarTodas = () => setActivas(IDS);

  const valor = {
    opciones: OPCIONES_DE_ACCESIBILIDAD,
    activas,
    estaActiva: (id) => activas.includes(id),
    alternar,
    alternarTodas,
    activarTodas,
    todasActivas,
    algunaActiva: activas.length > 0,
  };

  return <AccesibilidadCtx.Provider value={valor}>{children}</AccesibilidadCtx.Provider>;
}

/** Acceso al estado de accesibilidad desde cualquier componente. */
export function useAccesibilidad() {
  const ctx = useContext(AccesibilidadCtx);
  if (!ctx) throw new Error('useAccesibilidad debe usarse dentro de <AccesibilidadProvider>');
  return ctx;
}

/**
 * Dice si hay que evitar animaciones: por la preferencia del sistema
 * o porque la persona prendió "Reducir animaciones" en el toggle.
 *
 * USO: el.scrollIntoView({ behavior: sinAnimaciones() ? 'auto' : 'smooth' });
 */
export function sinAnimaciones() {
  if (typeof window === 'undefined') return true;
  const delSistema = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const delToggle = (document.documentElement.dataset.accesibilidad ?? '').split(' ').includes('animaciones');
  return delSistema || delToggle;
}

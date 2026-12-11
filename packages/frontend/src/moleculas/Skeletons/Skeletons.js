/**
 * Esqueletos de carga: CardsSkeleton (grilla de tarjetas), RowsSkeleton (filas) y
 * PageSkeleton (pantalla entera).
 *
 * USO: <CardsSkeleton n={6} />  |  <RowsSkeleton n={4} />  |  <PageSkeleton />
 * SI LO CAMBIÁS O SACÁS: El enunciado pide indicadores de carga. Úsalos mientras llega la respuesta del backend.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Un esqueleto nuevo: otro componente que arme bloques con <Skeleton/>.
 */
import { Grid, Skeleton } from '../../atomos';
import s from './Skeletons.module.css';

export function CardsSkeleton({ n = 6 }) {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">Cargando…</span>
      <Grid>{Array.from({ length: n }, (_, i) => <div key={i} className={s.card}><Skeleton height="1.2rem" /><Skeleton height="2.2rem" /><Skeleton lines={3} /><Skeleton height="2.75rem" /></div>)}</Grid>
    </div>
  );
}

export function RowsSkeleton({ n = 4 }) {
  return (
    <div aria-busy="true" className={s.rows}>
      <span className="sr-only" role="status">Cargando…</span>
      {Array.from({ length: n }, (_, i) => <div key={i} className={s.row}><Skeleton height="3.2rem" /></div>)}
    </div>
  );
}

/**
 * Pantalla entera: título, un par de líneas y tarjetas. Va cuando todavía no se sabe q
 * pantalla viene (mientras arranca la sesión o se redirige al login).
 */
export function PageSkeleton() {
  return (
    <div aria-busy="true" className={s.page}>
      <span className="sr-only" role="status">Cargando…</span>
      <div className={s.titulo}><Skeleton height="2.75rem" /></div>
      <Skeleton lines={2} />
      <Grid>{Array.from({ length: 3 }, (_, i) => <div key={i} className={s.card}><Skeleton height="1.2rem" /><Skeleton height="2.2rem" /><Skeleton lines={3} /></div>)}</Grid>
    </div>
  );
}

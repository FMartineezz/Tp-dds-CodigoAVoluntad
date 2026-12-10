/**
 * Esqueletos de carga: CardsSkeleton (grilla de tarjetas) y RowsSkeleton (filas).
 *
 * USO: <CardsSkeleton cantidad={6} />  |  <RowsSkeleton cantidad={4} />
 * SI LO CAMBIÁS O SACÁS: El enunciado pide indicadores de carga. Úsalos mientras llega la respuesta del backend.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Un esqueleto nuevo: otro componente que arme bloques con <Skeleton/>.
 */
import { Skeleton } from '../../atomos';
import { Grid } from '../Grid/Grid.js';
import estilos from './Skeletons.module.css';

export function CardsSkeleton({ cantidad = 6 }) {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">Cargando…</span>
      <Grid>{Array.from({ length: cantidad }, (_, indice) => <div key={indice} className={estilos.card}><Skeleton height="1.2rem" /><Skeleton height="2.2rem" /><Skeleton lines={3} /><Skeleton height="2.75rem" /></div>)}</Grid>
    </div>
  );
}

export function RowsSkeleton({ cantidad = 4 }) {
  return (
    <div aria-busy="true" className={estilos.rows}>
      <span className="sr-only" role="status">Cargando…</span>
      {Array.from({ length: cantidad }, (_, indice) => <div key={indice} className={estilos.row}><Skeleton height="3.2rem" /></div>)}
    </div>
  );
}

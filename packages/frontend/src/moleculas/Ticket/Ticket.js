/**
 * Tarjeta tipo ticket con borde perforado: LA tarjeta de proyecto. Incluye TicketRow.
 *
 * USO: Slots: meta (izq.), status (der.), title, children (filas), footer (acciones), stamp. titleAs define el nivel real del título.
 * SI LO CAMBIÁS O SACÁS: ProyectoCard (organismo) deja de funcionar.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Una fila nueva en la tarjeta: agregá un <TicketRow label="Algo">valor</TicketRow> entre los children.
 *   Un botón nuevo: ponelo dentro de footer={<>…</>}.
 */
import estilos from './Ticket.module.css';
import Heading from '../../atomos/Heading/Heading.js';
import { cx } from '../../utilidades/cx.js';

export function Ticket({ meta, status, title, titleAs = 'h3', tilt = false, stamp, footer, children }) {
  return (
    <article className={cx(estilos.ticket, tilt && estilos.tilt)}>
      <div className={estilos.head}>
        <span>{meta}</span>
        <span>{status}</span>
      </div>
      <Heading as={titleAs} size="h3" className={estilos.title}>
        {title}
      </Heading>
      <dl className={estilos.rows}>{children}</dl>
      {footer && <div className={estilos.footer}>{footer}</div>}
      {stamp && <div className={estilos.stamp}>{stamp}</div>}
    </article>
  );
}

/** Fila etiqueta/valor dentro de un Ticket. */
export function TicketRow({ label, children }) {
  return (
    <div className={estilos.row}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
/**
 * Tarjeta de un proyecto (usa Ticket). Se repite en Inicio, Proyectos, Colectivo, Mis proyectos…
 *
 * USO: proyecto, footer (botones propios), extra (filas extra).
 * SI LO CAMBIÁS O SACÁS: Cambiarla acá cambia todas las listas de proyectos a la vez.
 *
 * CÓMO AGREGAR UN HERMANO / EXTENDERLO:
 *   Una fila más: agregá un <TicketRow> en este archivo (para todas) o pasalo por extra (solo en una pantalla).
 */
import { Link } from 'react-router-dom';
import { Button, Progress, StatusBadge, Tag } from '../../atomos';
import { Ticket, TicketRow } from '../../moleculas';

// Número corto para la etiqueta «Proyecto #…». Los ids del backend son ObjectId de 24
// caracteres (ej. '6afe36dd7209c9e0efb5a619'): se muestran solo los últimos 6 ('b5a619').
// Si el id es corto (datos de prueba numéricos), se rellena con ceros: 7 → '007'.
function numeroCorto(id) {
  const texto = String(id);
  return texto.length > 6 ? texto.slice(-6) : texto.padStart(3, '0');
}

export function ProyectoCard({ proyecto, footer, extra }) {
  return (
    <Ticket
      meta={`Proyecto #${numeroCorto(proyecto.id)}`}
      status={<StatusBadge status={proyecto.estado} />}
      title={proyecto.titulo}
      footer={footer ?? <Button as={Link} to={`/proyectos/${proyecto.id}`} variant={proyecto.estado === 'abierto' ? 'primary' : 'secondary'}>{proyecto.estado === 'abierto' ? 'Ver y postularme' : 'Ver proyecto'}</Button>}
    >
      <TicketRow label="Colectivo">{proyecto.colectivo}</TicketRow>
      {extra}
      <TicketRow label="Buscamos">
        {proyecto.habilidades.map((habilidad, indice) => <Tag key={habilidad} tone={indice === 0 ? 'sand' : indice === 1 ? 'blue' : 'outline'}>{habilidad}</Tag>)}
      </TicketRow>
      <TicketRow label="Tiempo">{proyecto.tiempo} horas</TicketRow>
      <TicketRow label="Tipo">{proyecto.tipo}</TicketRow>
      {proyecto.modalidad && <TicketRow label="Modalidad"><Tag key={proyecto.modalidad}>{proyecto.modalidad}</Tag></TicketRow>}
      <TicketRow label="Avance">
        <Progress value={proyecto.avance} />
        <b>{proyecto.avance} %</b>
      </TicketRow>
    </Ticket>
  );
}

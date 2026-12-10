/**
 * SERVICIO del equipo administrativo: denuncias, reportes de problemas y bajas de cuentas.
 *
 * USO:
 *   const denuncias = await obtenerDenuncias({ estado: 'pendiente', colectivoId });
 *   const denuncia = await obtenerDenuncia(id);
 *   await cambiarEstadoDenuncia(id, 'resuelta');
 *   const reportes = await obtenerReportes('nuevo');
 *   await cambiarEstadoReporte(id, 'resuelto');
 *   await darDeBajaColectivo(id);   const bajas = await obtenerColectivosDadosDeBaja();
 *   await eliminarColaboradora(id);
 * Las listas de colectivos, proyectos y colaboradoras salen de las mismas funciones que usa
 * el resto del sitio (api/colectivos.js, api/proyectos.js, api/organizacion.js).
 * PENDIENTE (login): las rutas /admin/… todavía no están protegidas en el backend.
 */
import { api, sinVacios } from './cliente.js';
import { aColectivoDeLaVista } from './colectivos.js';

// Estados de una denuncia: valor del backend → texto que se ve.
export const ESTADOS_DE_DENUNCIA = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  resuelta: 'Resuelta',
  descartada: 'Descartada',
};

// Estados de un reporte de problema: valor del backend → texto que se ve.
export const ESTADOS_DE_REPORTE = {
  nuevo: 'Nuevo',
  en_revision: 'En revisión',
  resuelto: 'Resuelto',
};

// ───── Denuncias ─────

// ADAPTADOR: denuncia del backend → lo que usan las pantallas.
function aDenunciaDeLaVista(denuncia) {
  return {
    id: denuncia._id ?? denuncia.id,
    descripcion: denuncia.descripcion,
    fecha: new Date(denuncia.fecha),
    estado: denuncia.estado,
    colectivoId: denuncia.colectivoId,
    colectivo: denuncia.colectivoNombre ?? '',
  };
}

// GET /admin/denuncias?estado=&colectivoId= → las más nuevas primero.
export async function obtenerDenuncias({ estado, colectivoId } = {}) {
  const { data } = await api.get('/admin/denuncias', { params: sinVacios({ estado, colectivoId }) });
  return data.map(aDenunciaDeLaVista);
}

// GET /admin/denuncias/:id → la denuncia con quién la hizo, desde qué proyecto y si el
// colectivo sigue activo.
// La persona puede venir null (la colaboración se borró) y su nombre puede ser el alias.
export async function obtenerDenuncia(id) {
  const { data } = await api.get(`/admin/denuncias/${id}`);
  const persona = data.colaboracion?.personaColaboradora;
  const proyecto = data.colaboracion?.proyecto;
  return {
    ...aDenunciaDeLaVista(data),
    // false si el colectivo ya está dado de baja
    colectivoActivo: data.colectivoActivo !== false,
    persona: persona
      ? {
          id: persona._id,
          nombre: persona.nombreFantasia,
          contactos: persona.contactos ?? [],
        }
      : null,
    proyecto: proyecto ? { id: proyecto._id, titulo: proyecto.titulo } : null,
  };
}

// PATCH /admin/denuncias/:id/estado → en_revision | resuelta | descartada.
export async function cambiarEstadoDenuncia(id, estado) {
  const { data } = await api.patch(`/admin/denuncias/${id}/estado`, { estado });
  return aDenunciaDeLaVista(data);
}

// ───── Reportes de problemas ─────

// GET /admin/reportes?estado= → los más nuevos primero.
export async function obtenerReportes(estado) {
  const { data } = await api.get('/admin/reportes', { params: sinVacios({ estado }) });
  return data.map((reporte) => ({
    id: reporte._id,
    tipo: reporte.tipo,
    descripcion: reporte.descripcion,
    pantalla: reporte.pantalla,
    correo: reporte.correo,
    estado: reporte.estado,
    fecha: new Date(reporte.fecha),
  }));
}

// PATCH /admin/reportes/:id/estado → nuevo | en_revision | resuelto.
export async function cambiarEstadoReporte(id, estado) {
  await api.patch(`/admin/reportes/${id}/estado`, { estado });
}

// ───── Bajas ─────

// DELETE /colectivos/:id → baja lógica: deja de listarse y se borran sus contactos.
export async function darDeBajaColectivo(id) {
  await api.delete(`/colectivos/${id}`);
}

// GET /admin/colectivos/bajas → los colectivos dados de baja, el último primero.
// fechaDeBaja sale de `updatedAt`: después de la baja el colectivo ya no se modifica.
export async function obtenerColectivosDadosDeBaja() {
  const { data } = await api.get('/admin/colectivos/bajas');
  return data.map((colectivo) => ({ ...aColectivoDeLaVista(colectivo), fechaDeBaja: new Date(colectivo.updatedAt) }));
}

// DELETE /colaboradoras/:id → la cuenta se anonimiza (sus datos públicos se borran).
export async function eliminarColaboradora(id) {
  await api.delete(`/colaboradoras/${id}`);
}

// Fecha corta para las tablas: «25/11/2026».
export const fechaCorta = (fecha) => fecha.toLocaleDateString('es-AR');

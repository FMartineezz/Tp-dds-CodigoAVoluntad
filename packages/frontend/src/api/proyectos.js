/**
 * SERVICIO de proyectos: una función por endpoint y el ADAPTADOR de proyecto.
 *
 * USO:
 *   const pagina = await obtenerProyectos({ pagina: 1, limite: 6 });
 *     → { resultados: [proyecto…], pagina, limite, total, totalPaginas }
 *   const proyecto = await obtenerProyecto(id);
 *   const pagina = await obtenerProyectosDeColectivo(colectivoId, { pagina: 1, limite: 6 });
 *   await postularmeAPerfil(proyectoId, perfilId, { personaColaboradoraId, anonima });
 *   const ocupantes = await obtenerOcupantesDelProyecto(id);  → { [perfilId]: [ocupante…] }
 * Los proyectos salen con la forma que esperan ProyectoCard y las pantallas (ver aProyectoDeLaVista).
 * Otras áreas (panel de colaboradora, de organización) importan aProyectoDeLaVista de acá.
 */
import { api, sinVacios } from './cliente.js';
import { nombresDeHabilidades, titulos } from './habilidades.js';

export const COMPROMISOS = { total: 'en total', semanal: 'por semana', mensual: 'por mes' };
export const MODALIDADES = {
  gratuita: 'Gratuita',
  incentivo_economico: 'Incentivo económico',
  contratacion_eventual: 'Posible contratación',
};

// «3 h por semana» a partir de un perfil del backend.
export function textoDeTiempo(perfil) {
  if (!perfil?.horas) return 'A convenir';
  return `${perfil.horas} h ${COMPROMISOS[perfil.tipoDeCompromiso] ?? ''}`.trim();
}

// Estado que entiende StatusBadge: 'abierto' si todavía busca gente, 'cerrado' si no.
// Busca gente si no terminó, no se cerró la búsqueda a mano y no venció la fecha límite.
export function estadoDelProyecto(proyecto) {
  const vencida = proyecto.fechaLimiteBusqueda && new Date(proyecto.fechaLimiteBusqueda) < new Date();
  return proyecto.finalizado || proyecto.busquedaCerrada || vencida ? 'cerrado' : 'abierto';
}

// Avance = suma de los porcentajes de los logros (hitos) cumplidos.
export function avanceDelProyecto(proyecto) {
  return Math.min(100, (proyecto.logros ?? []).reduce((total, logro) => total + (logro.porcentaje ?? 0), 0));
}

// Lista sin repetidos (para juntar habilidades y modalidades de todos los perfiles).
const sinRepetidos = (lista) => [...new Set(lista)];

// ADAPTADOR: proyecto del backend → proyecto como lo esperan los componentes.
// `nombres` es el Map id → título de habilidades (nombresDeHabilidades()).
// `colectivo` puede venir como id (texto) o como objeto { _id, nombre } si el backend lo trae.
export function aProyectoDeLaVista(proyecto, nombres) {
  const perfiles = proyecto.perfiles ?? [];
  const colectivo = proyecto.colectivo && typeof proyecto.colectivo === 'object' ? proyecto.colectivo : null;
  return {
    id: proyecto._id,
    titulo: proyecto.titulo,
    descripcion: proyecto.descripcion,
    colectivo: colectivo?.nombre ?? '',
    colectivoId: colectivo?._id ?? proyecto.colectivo,
    estado: estadoDelProyecto(proyecto),
    finalizado: Boolean(proyecto.finalizado),
    busquedaCerrada: Boolean(proyecto.busquedaCerrada),
    habilidades: sinRepetidos(perfiles.flatMap((perfil) => titulos(perfil.habilidadesRequeridas, nombres))),
    tiempo: perfiles.length ? textoDeTiempo(perfiles[0]) : 'A convenir',
    modalidad: sinRepetidos(perfiles.map((perfil) => MODALIDADES[perfil.modalidadDeColaboracion]).filter(Boolean)),
    avance: avanceDelProyecto(proyecto),
    logros: proyecto.logros ?? [],
    urlSistema: proyecto.urlSistema ?? null,
    urlDonaciones: proyecto.urlDonaciones ?? null,
    fechaCierre: proyecto.fechaCierre ?? null,
    fechaLimiteBusqueda: proyecto.fechaLimiteBusqueda ?? null,
    // Los perfiles quedan como vienen del backend, con las habilidades ya traducidas a títulos.
    perfiles: perfiles.map((perfil) => ({
      ...perfil,
      id: perfil._id,
      requeridas: titulos(perfil.habilidadesRequeridas, nombres),
      opcionales: titulos(perfil.habilidadesOpcionales, nombres),
      tiempo: textoDeTiempo(perfil),
      modalidad: MODALIDADES[perfil.modalidadDeColaboracion] ?? perfil.modalidadDeColaboracion,
    })),
  };
}

// GET /proyectos?pagina=&limite= → una página de proyectos (del más nuevo al más viejo).
// Filtros opcionales (ver docs/DocumentacionAPI.md → Filtros): busqueda, estado
// ('abierto' | 'en_curso' | 'finalizado'), modalidad (clave de MODALIDADES) y habilidad (código).
export async function obtenerProyectos({ pagina = 1, limite = 20, ...filtros } = {}) {
  const [{ data }, nombres] = await Promise.all([
    api.get('/proyectos', { params: sinVacios({ pagina, limite, ...filtros }) }),
    nombresDeHabilidades(),
  ]);
  return { ...data, resultados: data.resultados.map((proyecto) => aProyectoDeLaVista(proyecto, nombres)) };
}

// GET /proyectos/:id → un proyecto. Si no existe, Axios lanza un error con status 404.
export async function obtenerProyecto(id) {
  const [{ data }, nombres] = await Promise.all([api.get(`/proyectos/${id}`), nombresDeHabilidades()]);
  return aProyectoDeLaVista(data, nombres);
}

// GET /colectivos/:colectivoId/proyectos?pagina=&limite= → una página con los proyectos de un
// colectivo (todos: abiertos, cerrados y finalizados). Si el colectivo no existe → 404.
// El backend manda el colectivo solo como id: si la pantalla ya sabe el nombre, lo pasa en
// `nombreColectivo` para que la tarjeta lo muestre.
export async function obtenerProyectosDeColectivo(colectivoId, { pagina = 1, limite = 20, nombreColectivo = '' } = {}) {
  const [{ data }, nombres] = await Promise.all([
    api.get(`/colectivos/${colectivoId}/proyectos`, { params: { pagina, limite } }),
    nombresDeHabilidades(),
  ]);
  return {
    ...data,
    resultados: data.resultados.map((proyectoDelBackend) => {
      const proyecto = aProyectoDeLaVista(proyectoDelBackend, nombres);
      return { ...proyecto, colectivo: proyecto.colectivo || nombreColectivo };
    }),
  };
}

// POST /proyectos/:proyectoId/perfiles/:perfilId/postulaciones → la colaboradora se postula a
// un perfil. Nace «pendiente» hasta que el colectivo la acepte o rechace.
// `anonima: true` = si la aceptan, la colaboración figura sin su nombre.
// Si el backend la rechaza (no tiene las habilidades, búsqueda cerrada, ya se postuló…),
// Axios lanza el error con { code, message } y la pantalla muestra ese mensaje.
export async function postularmeAPerfil(proyectoId, perfilId, { personaColaboradoraId, anonima = false }) {
  const { data } = await api.post(`/proyectos/${proyectoId}/perfiles/${perfilId}/postulaciones`, {
    personaColaboradoraId,
    anonima,
  });
  return data;
}

// Colaboraciones ACTIVAS de un proyecto, agrupadas por perfil: { [perfilId]: [ocupante…] }.
// Cada ocupante es { colaboracionId, personaId, nombre, anonima }.
// GET /proyectos/:id/colaboraciones trae el equipo (activas y dadas de baja): ocupan lugar
// solo las activas.
export async function obtenerOcupantesDelProyecto(proyectoId) {
  const { data } = await api.get(`/proyectos/${proyectoId}/colaboraciones`);
  const porPerfil = {};
  data
    .filter((colaboracion) => colaboracion.activo)
    .forEach((colaboracion) => {
      const perfilId = String(colaboracion.perfil?._id ?? colaboracion.perfil);
      const persona = colaboracion.personaColaboradora;
      // Si es anónima el backend manda personaColaboradora: null.
      const ocupante = {
        colaboracionId: colaboracion._id,
        personaId: persona?._id ?? null,
        nombre: colaboracion.anonima || !persona ? 'Contribución anónima' : persona.nombreFantasia,
        anonima: Boolean(colaboracion.anonima || !persona),
      };
      porPerfil[perfilId] = [...(porPerfil[perfilId] ?? []), ocupante];
    });
  return porPerfil;
}


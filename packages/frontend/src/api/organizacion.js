/**
 * SERVICIO del panel de ORGANIZACIÓN (colectivo con sesión): una función por endpoint y los
 * ADAPTADORES que traducen lo que manda el backend a la forma que usan las pantallas de
 * src/paginas/organizacion.
 *
 * USO (siempre con el id del colectivo que tiene la sesión, el `id` de useAuth()):
 *   const colectivo = await obtenerMiColectivo(id);
 *   const proyectos = await obtenerProyectosDelColectivo(id);       → [proyecto…]
 *   const postulaciones = await obtenerPostulacionesDelColectivo(id); → [postulación…]
 *   await resolverPostulacion(idPostulacion, 'aceptada');
 * Las funciones que MODIFICAN algo (crear, actualizar, borrar) devuelven la respuesta del
 * backend; si falla, Axios lanza el error y la pantalla lo muestra con mensajeDeError(error).
 * SI EL BACKEND CAMBIA UN NOMBRE: se arregla solo acá, en el adaptador correspondiente.
 */
import { api, sinVacios } from "./cliente.js";
import { urlDeFotoSubida } from "./fotos.js";
import { aProyectoDeLaVista } from "./proyectos.js";
import { nombresDeHabilidades, obtenerHabilidades, titulos } from "./habilidades.js";
import { textoDeCuando } from "./mensajes.js";
import { NOMBRES_DE_CONTACTO } from "./colaboradora.js";
import { esError } from "./errores.js";

// ───── VALORES QUE ACEPTA EL BACKEND ─────
// El backend guarda tipos y ubicaciones en minúsculas y sin tildes; la pantalla los muestra
// lindos. Cada opción es { valor: lo que viaja al backend, texto: lo que se ve }.

export const TIPOS_DE_COLECTIVO = [
  { valor: "fundacion", texto: "Fundación" },
  { valor: "ong", texto: "ONG" },
  { valor: "asociacion barrial", texto: "Asociación barrial" },
  { valor: "asamblea", texto: "Asamblea" },
];

export const UBICACIONES = [
  ["argentina", "Argentina"],
  ["caba", "CABA"],
  ["buenos aires", "Buenos Aires"],
  ["catamarca", "Catamarca"],
  ["chaco", "Chaco"],
  ["chubut", "Chubut"],
  ["cordoba", "Córdoba"],
  ["corrientes", "Corrientes"],
  ["entre rios", "Entre Ríos"],
  ["formosa", "Formosa"],
  ["jujuy", "Jujuy"],
  ["la pampa", "La Pampa"],
  ["la rioja", "La Rioja"],
  ["mendoza", "Mendoza"],
  ["misiones", "Misiones"],
  ["neuquen", "Neuquén"],
  ["rio negro", "Río Negro"],
  ["salta", "Salta"],
  ["san juan", "San Juan"],
  ["san luis", "San Luis"],
  ["santa cruz", "Santa Cruz"],
  ["santa fe", "Santa Fe"],
  ["santiago del estero", "Santiago del Estero"],
  ["tierra del fuego", "Tierra del Fuego"],
  ["tucuman", "Tucumán"],
].map(([valor, texto]) => ({ valor, texto }));

// Redes sociales que acepta el backend (enum TipoRedSocial).
export const REDES_SOCIALES = [
  { valor: "instagram", texto: "Instagram" },
  { valor: "facebook", texto: "Facebook" },
  { valor: "linkedin", texto: "LinkedIn" },
  { valor: "github", texto: "GitHub" },
  { valor: "x", texto: "X" },
  { valor: "youtube", texto: "YouTube" },
  { valor: "tiktok", texto: "TikTok" },
];

// ───── COLECTIVO ─────

// ADAPTADOR: colectivo del backend → datos que usa el panel. Los valores quedan como los
// guarda el backend (por ejemplo tipo 'fundacion') porque el formulario los vuelve a mandar.
function aMiColectivo(colectivo) {
  return {
    id: colectivo._id,
    nombre: colectivo.nombre,
    // URL del logo que subió, o null.
    foto: urlDeFotoSubida("colectivos", colectivo._id, colectivo.fotoSubida),
    descripcion: colectivo.descripcion ?? "",
    tipo: colectivo.tipoDeColectivo ?? "",
    ubicacion: colectivo.ubicacion ?? "",
    redes: colectivo.redesSociales ?? [],
    proyectos: colectivo.proyectos ?? [],
  };
}

// GET /colectivos/:id
export async function obtenerMiColectivo(colectivoId) {
  const { data } = await api.get(`/colectivos/${colectivoId}`);
  return aMiColectivo(data);
}

// PATCH /colectivos/:id → `cambios` con nombres del backend: { nombre, descripcion,
// tipoDeColectivo, ubicacion, redesSociales: [{ tipo, url }] }. Devuelve el colectivo nuevo.
export async function actualizarColectivo(colectivoId, cambios) {
  const { data } = await api.patch(`/colectivos/${colectivoId}`, cambios);
  return aMiColectivo(data);
}

// ───── PROYECTOS DEL COLECTIVO ─────

// GET /colectivos/:colectivoId/proyectos → todos los proyectos del colectivo (cualquier
// estado), con la forma de ProyectoCard. Se piden de a 100 (el máximo que acepta el backend)
// y se siguen pidiendo páginas hasta tenerlos todos.
// (Cuando src/api/proyectos.js exponga obtenerProyectosDeColectivo, se puede usar esa.)
export async function obtenerProyectosDelColectivo(colectivoId) {
  const nombres = await nombresDeHabilidades();
  const proyectos = [];
  let pagina = 1;
  let totalPaginas = 1;
  do {
    const { data } = await api.get(`/colectivos/${colectivoId}/proyectos`, {
      params: { pagina, limite: 100 },
    });
    proyectos.push(...data.resultados.map((proyecto) => aProyectoDeLaVista(proyecto, nombres)));
    totalPaginas = data.totalPaginas;
    pagina += 1;
  } while (pagina <= totalPaginas);
  return proyectos;
}

// POST /proyectos → crea un proyecto. `proyecto` ya viene con los nombres del backend
// (titulo, descripcion, colectivo = NOMBRE del colectivo, urlSistema, perfiles…).
export async function crearProyecto(proyecto) {
  const { data } = await api.post("/proyectos", proyecto);
  return data;
}

// PATCH /proyectos/:id → solo acepta { finalizado: true }, { fechaCierre } y { urlDonaciones }.
export async function actualizarProyecto(proyectoId, cambios) {
  const { data } = await api.patch(`/proyectos/${proyectoId}`, cambios);
  return data;
}

// Perfiles: POST, PATCH y DELETE /proyectos/:idProyecto/perfiles[/:idPerfil].
// Las habilidades viajan como CÓDIGOS (ver codigosDeHabilidades).
export async function agregarPerfil(proyectoId, perfil) {
  const { data } = await api.post(`/proyectos/${proyectoId}/perfiles`, perfil);
  return data;
}
export async function actualizarPerfil(proyectoId, perfilId, cambios) {
  const { data } = await api.patch(`/proyectos/${proyectoId}/perfiles/${perfilId}`, cambios);
  return data;
}
export async function eliminarPerfil(proyectoId, perfilId) {
  const { data } = await api.delete(`/proyectos/${proyectoId}/perfiles/${perfilId}`);
  return data;
}

// Logros: POST, PATCH y DELETE /proyectos/:proyectoId/logros[/:logroId].
// Cada logro es { descripcion, porcentaje, urlCodigoFuente }.
export async function agregarLogro(proyectoId, logro) {
  const { data } = await api.post(`/proyectos/${proyectoId}/logros`, logro);
  return data;
}
export async function actualizarLogro(proyectoId, logroId, cambios) {
  const { data } = await api.patch(`/proyectos/${proyectoId}/logros/${logroId}`, cambios);
  return data;
}
export async function eliminarLogro(proyectoId, logroId) {
  const { data } = await api.delete(`/proyectos/${proyectoId}/logros/${logroId}`);
  return data;
}

// El backend recibe las habilidades por CÓDIGO, pero la pantalla las muestra por título.
// Devuelve un Map título → código armado con el catálogo (GET /habilidades).
export async function codigosDeHabilidades() {
  const habilidades = await obtenerHabilidades();
  return new Map(habilidades.map((habilidad) => [habilidad.titulo, habilidad.codigo]));
}

// ───── POSTULACIONES ─────

// ADAPTADOR: postulación del backend → fila de la tabla.
// El backend manda el TÍTULO del proyecto y la DESCRIPCIÓN del perfil (para mostrar) y
// también proyectoId y perfilId (para filtrar y comparar).
function aPostulacionDeLaVista(postulacion) {
  const persona = postulacion.personaColaboradora ?? {};
  return {
    id: postulacion.id ?? postulacion._id,
    estado: postulacion.estado,
    proyecto: postulacion.proyecto,
    proyectoId: postulacion.proyectoId,
    perfil: postulacion.perfil,
    perfilId: postulacion.perfilId,
    persona: {
      id: persona.id ?? persona._id,
      nombre: persona.nombreFantasia ?? "Colaboradora",
      foto: urlDeFotoSubida("colaboradoras", persona.id ?? persona._id, persona.fotoSubida) ?? persona.foto ?? null,
      habilidades: (persona.habilidades ?? []).map((habilidad) => habilidad.titulo),
      presentacion: persona.presentacion ?? "",
    },
  };
}

// GET /colectivos/:colectivoId/postulaciones[?estado=pendiente]
export async function obtenerPostulacionesDelColectivo(colectivoId, estado) {
  const { data } = await api.get(`/colectivos/${colectivoId}/postulaciones`, {
    params: estado ? { estado } : {},
  });
  return data.map(aPostulacionDeLaVista);
}

// PATCH /postulaciones/:postulacionId con { estado: 'aceptada' | 'rechazada' }.
// Aceptar crea la colaboración (el backend controla el cupo del perfil).
export async function resolverPostulacion(postulacionId, estado) {
  const { data } = await api.patch(`/postulaciones/${postulacionId}`, { estado });
  return data;
}

// ───── EQUIPO (COLABORACIONES) ─────

// GET /proyectos/:id/colaboraciones → el equipo del proyecto (activas y dadas de baja).
// Acá se quedan las activas: son las que forman el equipo hoy.
// Si la colaboración es anónima, `persona` queda en null.
export async function obtenerEquipoDelProyecto(proyectoId) {
  const { data } = await api.get(`/proyectos/${proyectoId}/colaboraciones`);
  return data
    .filter((colaboracion) => colaboracion.activo)
    .map((colaboracion) => ({
      id: colaboracion._id,
      perfilId: colaboracion.perfil,
      anonima: Boolean(colaboracion.anonima),
      persona: colaboracion.personaColaboradora ? aColaboradoraDeLaVista(colaboracion.personaColaboradora) : null,
    }));
}

// DELETE /colaboraciones/:id → baja lógica (libera el cupo del perfil).
export async function darDeBajaColaboracion(colaboracionId) {
  // ?por=colectivo deja registrado que la baja la dio la organización
  const { data } = await api.delete(`/colaboraciones/${colaboracionId}`, {
    params: { por: "colectivo" },
  });
  return data;
}

// ───── VALORACIONES ─────

// POST /valoraciones: el colectivo valora a la persona de una colaboración ya terminada.
export async function valorarColaboracion(colaboracionId, { puntaje, texto }) {
  const cuerpo = { colaboracionId, evaluador: "colectivo", puntaje };
  if (texto?.trim()) cuerpo.comentario = texto.trim();
  const { data } = await api.post("/valoraciones", cuerpo);
  return data;
}

// GET /colectivo/:colectivoId/valoraciones?direccion=emitidas → ids de las colaboraciones
// que el colectivo YA valoró (para no ofrecer «Valorar» dos veces).
export async function colaboracionesYaValoradas(colectivoId) {
  const { data } = await api.get(`/colectivo/${colectivoId}/valoraciones`, {
    params: { direccion: "emitidas" },
  });
  return new Set(data.map((valoracion) => String(valoracion.colaboracion)));
}

// GET /personaColaboradora/:id/valoraciones → las que recibió de los colectivos.
// El backend no dice QUÉ colectivo la escribió (no expone el autor).
export async function obtenerValoracionesDeColaboradora(personaId) {
  const { data } = await api.get(`/personaColaboradora/${personaId}/valoraciones`);
  return data.map((valoracion) => ({
    id: valoracion._id,
    puntaje: valoracion.puntaje,
    texto: valoracion.comentario ?? "",
    fecha: valoracion.createdAt,
  }));
}

// ───── COLABORADORAS ─────

// ADAPTADOR: persona colaboradora del backend → forma de la vista.
// `nombres` (opcional) es el Map id → título de habilidades para traducirlas.
// Si el backend ya trae las habilidades como objetos { titulo }, se usan esos títulos.
export function aColaboradoraDeLaVista(persona, nombres) {
  const completo = [persona.nombre, persona.apellido].filter(Boolean).join(" ");
  const habilidades = (persona.habilidades ?? []).map((habilidad) =>
    typeof habilidad === "object" && habilidad?.titulo ? habilidad.titulo : nombres ? titulos([habilidad], nombres)[0] : null,
  );
  return {
    id: persona._id ?? persona.id,
    alias: persona.nombreFantasia ?? "",
    // Lo que se muestra como nombre: nombre y apellido si los cargó; si no, su alias.
    nombre: completo || persona.nombreFantasia || "Colaboradora",
    pronombres: Array.isArray(persona.pronombres) ? persona.pronombres.join("/") : (persona.pronombres ?? ""),
    bio: persona.presentacion ?? "",
    git: persona.git ?? "",
    redes: persona.redesSociales ?? [],
    // La foto subida; si no subió, el enlace que haya pegado; si no, null.
    foto: urlDeFotoSubida("colaboradoras", persona._id ?? persona.id, persona.fotoSubida) ?? persona.foto ?? null,
    sitioWeb: persona.sitioWeb ?? null,
    habilidades: habilidades.filter(Boolean),
    // true = acepta mensajes internos de los colectivos.
    mensajes: !persona.bloquearMensajeInterno,
  };
}

// Una página de colaboradoras ya adaptadas: { resultados, pagina, totalPaginas, total }.
async function paginaDeColaboradoras(ruta, { pagina, limite, ...filtros }) {
  const [{ data }, nombres] = await Promise.all([
    api.get(ruta, { params: sinVacios({ pagina, limite, ...filtros }) }),
    nombresDeHabilidades(),
  ]);
  return { ...data, resultados: data.resultados.map((persona) => aColaboradoraDeLaVista(persona, nombres)) };
}

// GET /colaboradoras?pagina=&limite= y filtros opcionales: busqueda (nombre o alias),
// habilidad (código) y aceptaMensajes (true = solo quienes reciben mensajes).
export function obtenerColaboradoras({ pagina = 1, limite = 10, ...filtros } = {}) {
  return paginaDeColaboradoras("/colaboradoras", { pagina, limite, ...filtros });
}

// GET /proyectos/:idProyecto/perfiles/:idPerfil/colaboradoras-acordes?pagina=&limite=
export function obtenerColaboradorasAcordes(
  proyectoId,
  perfilId,
  { pagina = 1, limite = 10 } = {},
) {
  return paginaDeColaboradoras(
    `/proyectos/${proyectoId}/perfiles/${perfilId}/colaboradoras-acordes`,
    { pagina, limite },
  );
}

// GET /colaboradoras/:id
export async function obtenerColaboradora(personaId) {
  const [{ data }, nombres] = await Promise.all([
    api.get(`/colaboradoras/${personaId}`),
    nombresDeHabilidades(),
  ]);
  return aColaboradoraDeLaVista(data, nombres);
}

// GET /colaboradoras/:id/contactos?colectivoId= → [{ tipo, valor }] con el tipo ya para
// mostrar ('Correo', 'WhatsApp'…). Devuelve null si el colectivo no tiene acceso (403): solo
// los ven los colectivos con los que la persona colabora.
// PENDIENTE (login): `colectivoId` dice quién pide; con el login sale del token.
export async function obtenerContactosDeColaboradora(personaId, colectivoId) {
  try {
    const { data } = await api.get(`/colaboradoras/${personaId}/contactos`, {
      params: { colectivoId },
    });
    return data.map((contacto) => ({ tipo: NOMBRES_DE_CONTACTO[contacto.tipo] ?? contacto.tipo, valor: contacto.valor }));
  } catch (error) {
    if (esError(error, 403)) return null;
    throw error;
  }
}

// ───── NOTIFICACIONES ─────

// GET /colectivos/:colectivoId/notificaciones → [{ id, texto, cuando }] para la campana.
export async function obtenerNotificacionesDelColectivo(colectivoId) {
  const { data } = await api.get(`/colectivos/${colectivoId}/notificaciones`);
  return data.map((notificacion) => ({ id: notificacion._id, texto: notificacion.texto, cuando: textoDeCuando(notificacion.createdAt) }));
}

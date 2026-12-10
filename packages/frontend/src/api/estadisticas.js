/**
 * SERVICIO de estadísticas (GET /estadisticas).
 *
 * USO: const estadisticas = await obtenerEstadisticas();
 *   → { proyectos, activos, finalizados, colectivos, colaboradoras, colaboraciones,
 *       colectivosPorUbicacion: [[texto, cantidad]…],
 *       postulacionesPorProyecto: [{ etiqueta, aceptadas, pendientes, rechazadas }…],
 *       crudo }   (crudo = la respuesta tal cual, para la página de la API pública)
 * OJO: el backend limita este endpoint a 5 pedidos cada 20 minutos por IP (si se pasa
 * responde 429). Por eso la respuesta se pide UNA vez y se guarda mientras la pestaña siga
 * abierta: Inicio e Info la comparten.
 */
import { api } from "./cliente.js";
import { textoDeUbicacion } from "./colectivos.js";

// Promesa guardada: el primer pedido la crea y los siguientes reutilizan la misma.
let guardadas = null;

export function obtenerEstadisticas() {
  if (!guardadas) {
    guardadas = api
      .get("/estadisticas", { headers: { "x-api-key": import.meta.env.VITE_API_APIKEY } })
      .then(({ data }) => aEstadisticasDeLaVista(data))
      .catch((error) => {
        // Si falló, se olvida para que el próximo intento vuelva a pedirlas.
        guardadas = null;
        throw error;
      });
  }
  return guardadas;
}

// ADAPTADOR: la respuesta anidada del backend → cifras sueltas y listas [etiqueta, valor]
// listas para el gráfico <Barras>.
function aEstadisticasDeLaVista(estadisticas) {
  const proyectos = estadisticas.estadisticasProyectos?.proyectos ?? {};
  return {
    proyectos: proyectos.total ?? 0,
    activos: proyectos.activos ?? 0,
    finalizados: proyectos.finalizados ?? 0,
    colectivos: estadisticas.estadisticasColectivos?.total ?? 0,
    colaboradoras: estadisticas.estadisticasPersonasColaboradoras?.total ?? 0,
    colaboraciones: estadisticas.estadisticasColaboraciones?.total ?? 0,
    colectivosPorUbicacion: (estadisticas.estadisticasColectivos?.porUbicacion ?? []).map((ubicacion) => [
      textoDeUbicacion(ubicacion.ubicacion),
      ubicacion.cantidad,
    ]),
    // Por proyecto, cuántas postulaciones terminaron aceptadas, pendientes o rechazadas
    // (para el gráfico de barras apiladas).
    postulacionesPorProyecto: (estadisticas.estadisticasProyectos?.postulacionesPorProyecto ?? []).map((proyecto) => ({
      etiqueta: proyecto.proyecto,
      aceptadas: proyecto.cantidadPostulacionesAceptadas ?? 0,
      pendientes: proyecto.cantidadPostulacionesPendientes ?? 0,
      rechazadas: proyecto.cantidadPostulacionesRechazadas ?? 0,
    })),
    crudo: estadisticas,
  };
}

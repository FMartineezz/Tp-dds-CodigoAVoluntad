/**
 * SERVICIO de preferencias de la cuenta (GET/PUT /preferencias/accesibilidad).
 *
 * USO: const opciones = await obtenerPreferenciasAccesibilidad();
 *      await guardarPreferenciasAccesibilidad(['graficos', 'bordes']);
 * Necesitan sesión: el token lo agrega cliente.js. Sirven para colectivos, colaboradoras y admin.
 */
import { api } from './cliente.js';

/** Las mejoras que la cuenta tiene guardadas ([] si nunca guardó). */
export async function obtenerPreferenciasAccesibilidad() {
  const { data } = await api.get('/preferencias/accesibilidad');
  return data.opciones;
}

/** Reemplaza las mejoras guardadas de la cuenta y devuelve las que quedaron. */
export async function guardarPreferenciasAccesibilidad(opciones) {
  const { data } = await api.put('/preferencias/accesibilidad', { opciones });
  return data.opciones;
}

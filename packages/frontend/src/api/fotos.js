/**
 * SERVICIO de fotos de perfil subidas (colectivos y colaboradoras). Se guardan en MongoDB.
 *
 * USO:
 *   const fotoSubida = await subirFoto('colectivos', id, archivo);   // archivo = File del <input>
 *   await borrarFoto('colaboradoras', id);
 *   urlDeFotoSubida('colectivos', id, c.fotoSubida)  → URL para <Avatar foto=…>, o null
 * Se manda la foto original: el backend la recorta y la comprime a 256×256 con sharp.
 */
import { api } from './cliente.js';

// URL de la foto subida, o null si no tiene. `fotoSubida` es la fecha que manda el backend:
// va en ?v= para que, si cambia la foto, el navegador no muestre la vieja guardada.
export function urlDeFotoSubida(recurso, id, fotoSubida) {
  if (!fotoSubida || !id) return null;
  return `${import.meta.env.VITE_API_URL}/${recurso}/${id}/foto?v=${Date.parse(fotoSubida)}`;
}

// PUT /:recurso/:id/foto → sube la foto tal cual. Devuelve la URL nueva para mostrarla.
export async function subirFoto(recurso, id, archivo) {
  const { data } = await api.put(`/${recurso}/${id}/foto`, archivo, {
    headers: { 'Content-Type': archivo.type },
  });
  return urlDeFotoSubida(recurso, id, data.fotoSubida);
}

// DELETE /:recurso/:id/foto
export async function borrarFoto(recurso, id) {
  await api.delete(`/${recurso}/${id}/foto`);
}

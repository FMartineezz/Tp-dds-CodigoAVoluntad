/**
 * Las mejoras de accesibilidad que se pueden prender. Son las mismas opciones que la
 * pantalla /accesibilidad del front (contexto/Accesibilidad.js): si sumás una, va en los dos.
 */
export const OpcionAccesibilidad = Object.freeze({
  GRAFICOS: "graficos", // texturas y cantidades en los gráficos
  ICONOS: "iconos", // íconos en los errores y en los estados
  BORDES: "bordes", // borde propio en pendiente, rechazado y cerrado
  ANIMACIONES: "animaciones", // menos animaciones
  TEXTO: "texto", // texto 25% más grande
});

/**
 * Las mejoras de accesibilidad que eligió una cuenta. Se guardan por el id de Keycloak
 * (y no por colectivo o colaboradora) para que también las tenga el admin.
 * Una cuenta que nunca guardó nada tiene todas apagadas.
 */
export class PreferenciasAccesibilidad {
  /**
   * @param {string} keycloakId El `sub` del token de la cuenta.
   * @param {string[]} [opciones] Las mejoras prendidas (valores de OpcionAccesibilidad).
   */
  constructor(keycloakId, opciones = []) {
    this.keycloakId = keycloakId;
    // Sin repetidas y en el orden de OpcionAccesibilidad, así dos guardados iguales se ven iguales
    this.opciones = Object.values(OpcionAccesibilidad).filter((opcion) => opciones.includes(opcion));
    this.actualizadas = new Date();
  }
}

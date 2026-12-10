import { PreferenciasAccesibilidad } from "../models/preferenciasAccesibilidad.js";

/**
 * Lo que devuelve la API: solo las opciones prendidas (el id de Keycloak ya lo sabe quien pregunta).
 * @typedef {{ opciones: string[] }} PreferenciasDeLaCuenta
 */

/** Las mejoras de accesibilidad que eligió cada cuenta (pantalla /accesibilidad del front). */
export class PreferenciasAccesibilidadService {
  /**
   * @param {object} deps
   * @param {import("../repositories/preferenciasAccesibilidadRepository.js").PreferenciasAccesibilidadRepository} deps.preferenciasAccesibilidadRepository
   */
  constructor({ preferenciasAccesibilidadRepository }) {
    this.repository = preferenciasAccesibilidadRepository;
  }

  /**
   * Las preferencias de la cuenta. Si nunca guardó, todas apagadas.
   * @param {string} keycloakId
   * @returns {Promise<PreferenciasDeLaCuenta>}
   */
  async obtenerPreferencias(keycloakId) {
    const guardadas = await this.repository.obtenerPorKeycloakId(keycloakId);
    return { opciones: guardadas?.opciones ?? [] };
  }

  /**
   * Reemplaza las preferencias de la cuenta (las opciones ya vienen validadas por
   * validarPreferenciasAccesibilidad). Una lista vacía las apaga todas.
   * @param {string} keycloakId
   * @param {string[]} opciones
   * @returns {Promise<PreferenciasDeLaCuenta>}
   */
  async guardarPreferencias(keycloakId, opciones) {
    const guardadas = await this.repository.guardar(new PreferenciasAccesibilidad(keycloakId, opciones));
    return { opciones: guardadas.opciones };
  }
}

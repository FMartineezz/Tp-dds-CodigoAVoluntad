import { PreferenciasAccesibilidadModel } from "../schemas/preferenciasAccesibilidadSchema.js";

/** Acceso a la colección de preferencias de accesibilidad (una fila por cuenta de Keycloak). */
export class PreferenciasAccesibilidadRepository {
  constructor() {
    this.model = PreferenciasAccesibilidadModel;
  }

  /**
   * @param {string} keycloakId
   * @returns {Promise<import("../types.js").PreferenciasAccesibilidadGuardadas | null>} null si nunca guardó.
   */
  async obtenerPorKeycloakId(keycloakId) {
    return await this.model.findOne({ keycloakId }).lean();
  }

  /**
   * Guarda las preferencias de la cuenta: las crea la primera vez y después las reemplaza.
   * @param {import("../models/preferenciasAccesibilidad.js").PreferenciasAccesibilidad} preferencias
   * @returns {Promise<import("../types.js").PreferenciasAccesibilidadGuardadas>}
   */
  async guardar({ keycloakId, opciones, actualizadas }) {
    return await this.model
      .findOneAndUpdate(
        { keycloakId },
        { opciones, actualizadas },
        { new: true, upsert: true, runValidators: true },
      )
      .lean();
  }
}

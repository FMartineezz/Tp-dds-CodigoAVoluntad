/** Endpoints de las preferencias de accesibilidad de la cuenta (routes/preferenciasAccesibilidadRoutes.js). */
export class PreferenciasAccesibilidadController {
  /**
   * @param {object} deps
   * @param {import("../services/preferenciasAccesibilidadService.js").PreferenciasAccesibilidadService} deps.preferenciasAccesibilidadService
   */
  constructor({ preferenciasAccesibilidadService }) {
    this.service = preferenciasAccesibilidadService;
  }

  /**
   * GET /preferencias/accesibilidad → 200 con { opciones } de la cuenta del token.
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  obtenerPreferencias = async (req, res) => {
    res.status(200).json(await this.service.obtenerPreferencias(req.user.id));
  };

  /**
   * PUT /preferencias/accesibilidad { opciones } → 200 con lo que quedó guardado.
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  guardarPreferencias = async (req, res) => {
    res.status(200).json(await this.service.guardarPreferencias(req.user.id, req.body.opciones));
  };
}

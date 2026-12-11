import { z as zod } from "zod";
import ErrorCatalog from "../../errors/errorCatalog.js";
import { AppError } from "../../errors/appError.js";
import { OpcionAccesibilidad } from "../../models/preferenciasAccesibilidad.js";

export const preferenciasAccesibilidadSchema = zod.object({
  opciones: zod.array(zod.enum(Object.values(OpcionAccesibilidad)), {
    required_error: "PREFERENCIAS_OPCIONES_REQUERIDAS",
    invalid_type_error: "PREFERENCIAS_OPCIONES_REQUERIDAS",
  }),
});

/**
 * Valida el body de PUT /preferencias/accesibilidad: { opciones: [...] } con opciones conocidas.
 * Deja en req.body solo las opciones (sin campos desconocidos).
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {AppError} 400 si falta la lista o trae una opción que no existe.
 */
const validarPreferenciasAccesibilidad = (req, res, next) => {
  const resultado = preferenciasAccesibilidadSchema.safeParse(req.body ?? {});

  if (!resultado.success) {
    const { message, path } = resultado.error.issues[0];
    // Si el error es de un elemento de la lista (path = ["opciones", i]), avisamos cuál vino mal
    if (message === "PREFERENCIAS_OPCIONES_REQUERIDAS") {
      throw new AppError(ErrorCatalog.PREFERENCIAS_OPCIONES_REQUERIDAS, 400);
    }
    throw new AppError(ErrorCatalog.PREFERENCIAS_OPCION_INVALIDA, 400, req.body.opciones[path[1]]);
  }

  req.body = resultado.data;
  next();
};

export default validarPreferenciasAccesibilidad;

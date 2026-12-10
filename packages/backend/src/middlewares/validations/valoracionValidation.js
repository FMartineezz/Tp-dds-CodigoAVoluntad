import { z as zod } from "zod";
import { AppError } from "../../errors/appError.js";
import ErrorCatalog from "../../errors/errorCatalog.js";

export const valoracionSchema = zod.object({
  colaboracionId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "VALORACION_COLABORACION_ID_INVALIDO",
  }),
  puntaje: zod
    .number({ invalid_type_error: "VALORACION_PUNTAJE_FORMATO" })
    .int("VALORACION_PUNTAJE_FORMATO")
    .min(1, "VALORACION_PUNTAJE_RANGO")
    .max(5, "VALORACION_PUNTAJE_RANGO"),

  comentario: zod
    .string({ invalid_type_error: "VALORACION_COMENTARIO_FORMATO" })
    .trim()
    .max(500, "VALORACION_COMENTARIO_LARGO")
    .optional()
    .nullable(),
});

/**
 * Valida el body de POST /valoraciones (colaboración, puntaje 1 a 5 y comentario opcional)
 * y reemplaza req.body por los datos parseados. Quién valora no viene en el body: sale de la
 * cuenta logueada (si mandan `evaluador`, zod lo descarta).
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarValoracion = (req, res, next) => {
  const resultado = valoracionSchema.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  req.body = resultado.data;
  next();
};

export default validarValoracion;

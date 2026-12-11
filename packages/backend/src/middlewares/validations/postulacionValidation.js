import { z as zod } from "zod";
import ErrorCatalog from "../../errors/errorCatalog.js";
import { AppError } from "../../errors/appError.js";
import { EstadoPostulacion } from "../../models/postulacion.js";

const postulacionSchema = zod.object({
  anonima: zod.boolean({ invalid_type_error: "POSTULACION_ANONIMA_FORMATO" }).optional(),
});

/**
 * Valida el body de POST /proyectos/:proyectoId/perfiles/:perfilId/postulaciones: `anonima`
 * booleano opcional. Quién se postula no viene en el body: sale de la cuenta logueada.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarPostulacion = (req, res, next) => {
  const resultado = postulacionSchema.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  next();
};

const resolucionPostulacionSchema = zod.object({
  estado: zod.preprocess(
    (valor) => (typeof valor === "string" ? valor.toLowerCase() : valor),
    zod.enum([EstadoPostulacion.ACEPTADA, EstadoPostulacion.RECHAZADA], {
      errorMap: (issue) => ({
        message:
          issue.code === "invalid_type"
            ? "POSTULACION_ESTADO_REQUERIDO"
            : "POSTULACION_ESTADO_INVALIDO",
      }),
    }),
  ),
});

/**
 * Valida el `estado` de PATCH /postulaciones/:postulacionId (aceptada o rechazada, sin importar
 * mayúsculas) y lo deja normalizado en req.body.estado.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarResolucionPostulacion = (req, res, next) => {
  const resultado = resolucionPostulacionSchema.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  req.body.estado = resultado.data.estado;

  next();
};

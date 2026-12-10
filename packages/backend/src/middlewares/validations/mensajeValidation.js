import { z as zod } from "zod";
import ErrorCatalog from "../../errors/errorCatalog.js";
import { AppError } from "../../errors/appError.js";

const mensajeSchema = zod.object({
  // zod.any().refine(...) -> "requerido" va adentro del refine porque zod.any() acepta undefined
  colectivoId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_COLECTIVO_REQUERIDO",
  }),
  personaColaboradoraId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_PERSONA_COLABORADORA_REQUERIDO",
  }),
  proyectoId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_PROYECTO_REQUERIDO",
  }),
  texto: zod
    .string({
      required_error: "MENSAJE_TEXTO_REQUERIDO",
      invalid_type_error: "MENSAJE_TEXTO_FORMATO",
    })
    .min(1, "MENSAJE_TEXTO_REQUERIDO"),
});

const lecturaSchema = zod.object({
  colectivoId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_COLECTIVO_REQUERIDO",
  }),
  personaColaboradoraId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_PERSONA_COLABORADORA_REQUERIDO",
  }),
  proyectoId: zod.any().refine((valor) => valor !== undefined && valor !== null, {
    message: "MENSAJE_PROYECTO_REQUERIDO",
  }),
  leido: zod.boolean(),
});

/**
 * Valida el body de POST /mensajes: ids de colectivo, persona y proyecto (la conversación) y
 * texto. Quién escribe no viene en el body: sale de la cuenta logueada.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarMensaje = (req, res, next) => {
  const resultado = mensajeSchema.safeParse(req.body);

  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }

  next();
};

/**
 * Valida el body de PATCH /mensajes: ids de colectivo, persona y proyecto (la conversación) y
 * `leido`. Quién lee no viene en el body: sale de la cuenta logueada.
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @throws {import("../../errors/appError.js").AppError} 400 con el error del catálogo que indique zod.
 */
export const validarLecturaDeMensajes = (req, res, next) => {
  const resultado = lecturaSchema.safeParse(req.body);
  if (!resultado.success) {
    const codigo = resultado.error.issues[0].message;
    throw new AppError(ErrorCatalog[codigo], 400);
  }
  next();
};

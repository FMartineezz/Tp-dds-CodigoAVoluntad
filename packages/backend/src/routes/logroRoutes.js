import { Router } from "express";
import { logroController } from "../container.js";
import {
  validarLogro,
  validarActualizacionLogro,
} from "../middlewares/validations/logroValidation.js";
import { exigirIdsValidos } from "../middlewares/validations/idValidation.js";
import { verifyToken, exigirRol } from "../middlewares/auth.js";
import { cargarCuenta } from "../container.js";
import ErrorCatalog from "../errors/errorCatalog.js";

// Cargar, editar y borrar logros es solo del colectivo dueño (el service chequea que sea el dueño)
const soloOrg = [verifyToken, cargarCuenta, exigirRol("org")];

const pathLogros = "/proyectos/:proyectoId/logros";

/**
 * Rutas de logros de un proyecto (/proyectos/:proyectoId/logros).
 * @returns {import("express").Router}
 */
export default function logroRoutes() {
  const router = Router();
  exigirIdsValidos(router, {
    proyectoId: ErrorCatalog.PROYECTO_NO_ENCONTRADO,
    logroId: ErrorCatalog.PROYECTO_LOGRO_NO_ENCONTRADO,
  });

  router.post(pathLogros, ...soloOrg, validarLogro, logroController.crearLogro);

  router.get(pathLogros, logroController.obtenerLogros);

  router.get(pathLogros + "/:logroId", logroController.obtenerLogroPorId);

  router.patch(
    pathLogros + "/:logroId",
    ...soloOrg,
    validarActualizacionLogro,
    logroController.actualizarLogro,
  );

  router.delete(pathLogros + "/:logroId", ...soloOrg, logroController.eliminarLogro);

  return router;
}

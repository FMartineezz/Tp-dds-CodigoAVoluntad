import { Router } from "express";
import { postulacionController } from "../container.js";
import {
  validarPostulacion,
  validarResolucionPostulacion,
} from "../middlewares/validations/postulacionValidation.js";
import { exigirIdsValidos } from "../middlewares/validations/idValidation.js";
import { verifyToken, exigirRol } from "../middlewares/auth.js";
import { cargarCuenta } from "../container.js";
import ErrorCatalog from "../errors/errorCatalog.js";

const soloCol = [verifyToken, cargarCuenta, exigirRol("col")];
const soloOrg = [verifyToken, cargarCuenta, exigirRol("org")];

/**
 * Rutas de postulaciones: alta, resolución y listados por persona o colectivo.
 * @returns {import("express").Router}
 */
export default function postulacionRoutes() {
  const router = Router();
  exigirIdsValidos(router, {
    id: ErrorCatalog.COLABORADORA_NO_ENCONTRADA,
    colectivoId: ErrorCatalog.COLECTIVO_NO_ENCONTRADO,
    proyectoId: ErrorCatalog.PROYECTO_NO_ENCONTRADO,
    perfilId: ErrorCatalog.PERFIL_NO_ENCONTRADO,
    postulacionId: ErrorCatalog.POSTULACION_NO_ENCONTRADA,
  });

  router.get("/colaboradoras/:id/postulaciones", ...soloCol, postulacionController.listarDePersona);

  router.get(
    "/colectivos/:colectivoId/postulaciones",
    ...soloOrg,
    postulacionController.listarDeColectivo,
  );

  router.post(
    "/proyectos/:proyectoId/perfiles/:perfilId/postulaciones",
    ...soloCol,
    validarPostulacion,
    postulacionController.crearPostulacion,
  );

  router.patch(
    "/postulaciones/:postulacionId",
    ...soloOrg,
    validarResolucionPostulacion,
    postulacionController.actualizarPostulacion,
  );

  return router;
}

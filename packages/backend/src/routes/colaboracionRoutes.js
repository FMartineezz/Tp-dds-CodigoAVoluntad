import { Router } from "express";
import { cargarCuenta, colaboracionController } from "../container.js";
import { exigirIdsValidos } from "../middlewares/validations/idValidation.js";
import ErrorCatalog from "../errors/errorCatalog.js";
import { exigirRol, verifyToken } from "../middlewares/auth.js";

const OrgOCol = [verifyToken, cargarCuenta, exigirRol("col", "org")];

/**
 * Rutas de colaboraciones: consulta, baja y listados por persona o proyecto.
 * @returns {import("express").Router}
 */
export default function colaboracionRoutes() {
  const router = Router();
  exigirIdsValidos(router, {
    id: ErrorCatalog.COLABORACION_NO_ENCONTRADA,
    personaColaboradoraId: ErrorCatalog.COLABORADORA_NO_ENCONTRADA,
    proyectoId: ErrorCatalog.PROYECTO_NO_ENCONTRADO,
  });

  router.get("/colaboraciones", colaboracionController.obtenerColaboraciones);

  router.get("/colaboraciones/:id", colaboracionController.obtenerColaboracionPorId);

  // Baja: ?por=persona o ?por=colectivo registra quién la dio (opcional)
  router.delete("/colaboraciones/:id", ...OrgOCol, colaboracionController.desactivarColaboracion);

  // Historial de una colaboradora y equipo de un proyecto (activas y dadas de baja)
  router.get(
    "/colaboradoras/:personaColaboradoraId/colaboraciones",
    colaboracionController.obtenerColaboracionesDePersona,
  );

  router.get(
    "/proyectos/:proyectoId/colaboraciones",
    colaboracionController.obtenerColaboracionesDeProyecto,
  );

  return router;
}

import { Router } from "express";
import { verifyToken } from "../middlewares/auth.js";
import validarPreferenciasAccesibilidad from "../middlewares/validations/preferenciasAccesibilidadValidation.js";
import { preferenciasAccesibilidadController } from "../container.js";

/**
 * Rutas de las preferencias de accesibilidad de la cuenta que hace el pedido.
 * Solo piden el token (no cargarCuenta): así también las usa el admin, que no tiene
 * colectivo ni colaboradora.
 * @returns {import("express").Router}
 */
export default function preferenciasAccesibilidadRoutes() {
  const router = Router();

  router.get(
    "/preferencias/accesibilidad",
    verifyToken,
    preferenciasAccesibilidadController.obtenerPreferencias,
  );
  router.put(
    "/preferencias/accesibilidad",
    verifyToken,
    validarPreferenciasAccesibilidad,
    preferenciasAccesibilidadController.guardarPreferencias,
  );

  return router;
}

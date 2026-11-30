import { Router } from "express";
import { mensajeController, cargarCuenta } from "../container.js";
import {
  validarMensaje,
  validarLecturaDeMensajes,
} from "../middlewares/validations/mensajeValidation.js";
import { verifyToken, exigirRol } from "../middlewares/auth.js";

const colOOrg = [verifyToken, cargarCuenta, exigirRol("col", "org")];

/**
 * Rutas de mensajes: envío y marcado como leídos.
 * @returns {import("express").Router}
 */
export default function mensajeRoutes() {
  const router = Router();

  router.post("/mensajes", ...colOOrg, validarMensaje, mensajeController.enviarMensaje);

  router.patch(
    "/mensajes",
    ...colOOrg,
    validarLecturaDeMensajes,
    mensajeController.marcarComoLeidos,
  );

  return router;
}

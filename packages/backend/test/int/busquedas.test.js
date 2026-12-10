import request from "supertest";
import mongoose from "mongoose";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { ProyectoModel } from "../../src/schemas/proyectoSchema.js";
import { randomUUID } from "node:crypto";
import { authDe, authSinCuenta } from "./utils/auth.js";
import { CAPTCHA_DE_PRUEBA, usarHcaptchaSimulado } from "./utils/captcha.js";

usarBaseDeDatos();
usarHcaptchaSimulado();

// El colectivo logueado que publica los proyectos (se crea en el beforeEach)
let asamblea;

/**
 * Da de alta una cuenta por la API, como lo hace el front después de registrarse en Keycloak.
 * Devuelve lo que respondió la API más el keycloackId, para pedir tokens a su nombre.
 * @param {string} ruta "/colectivos" o "/colaboradoras".
 * @param {object} body
 */
const altaDeCuenta = async (ruta, body) => {
  const keycloackId = randomUUID();
  const respuesta = await request(app)
    .post(ruta)
    .set(authSinCuenta(keycloackId))
    .send({ ...body, captcha: CAPTCHA_DE_PRUEBA });
  expect(respuesta.status).toBe(201);
  return { ...respuesta.body, keycloackId };
};

const idInexistente = () => new mongoose.Types.ObjectId().toString();

const perfil = (habilidadesRequeridas, habilidadesOpcionales = []) => ({
  descripcion: "Perfil",
  habilidadesRequeridas,
  habilidadesOpcionales,
  horas: 10,
  tipoDeCompromiso: "semanal",
  modalidadDeColaboracion: "gratuita",
});

const crearProyecto = async (titulo, perfiles) => {
  const respuesta = await request(app).post("/proyectos").set(authDe(asamblea)).send({
    titulo,
    descripcion: "Descripción",
    perfiles,
    colectivo: "Asamblea Norte",
    urlSistema: "https://sistema.org",
  });
  expect(respuesta.status).toBe(201);
  return respuesta.body;
};

const crearColaboradora = (nombreFantasia, habilidades) =>
  altaDeCuenta("/colaboradoras", {
    nombreFantasia,
    git: `github:${nombreFantasia}`,
    habilidades,
    presentacion: "Presentación",
    contactos: [{ tipo: "email", valor: `${nombreFantasia}@mail.com` }],
  });

/**
 * Pide los proyectos acordes de la colaboradora, logueada como ella.
 * @param {{ id: string, keycloackId: string }} colaboradora
 */
const proyectosAcordesDe = (colaboradora) =>
  request(app).get(`/colaboradoras/${colaboradora.id}/proyectos-acordes`).set(authDe(colaboradora));

describe("Búsquedas (HTTP)", () => {
  beforeEach(async () => {
    for (const titulo of ["Node", "React", "Python"]) {
      await request(app).post("/habilidades").send({ titulo, descripcion: "d" });
    }
    asamblea = await altaDeCuenta("/colectivos", {
      nombre: "Asamblea Norte",
      descripcion: "Asamblea",
      ubicacion: "caba",
      tipoDeColectivo: "asamblea",
    });
  });

  describe("GET /proyectos/:idProyecto/perfiles/:idPerfil/colaboradoras-acordes", () => {
    test("devuelve las colaboradoras con alguna habilidad requerida, sin contactos", async () => {
      // Preparación
      const proyecto = await crearProyecto("Web", [perfil(["node", "react"], ["python"])]);
      await crearColaboradora("ada", ["node"]);
      await crearColaboradora("dan", ["react"]);
      await crearColaboradora("guido", ["python"]);
      const perfilId = proyecto.perfiles[0]._id;

      // Ejecución
      const respuesta = await request(app).get(
        `/proyectos/${proyecto._id}/perfiles/${perfilId}/colaboradoras-acordes`,
      );

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body.resultados.map((c) => c.nombreFantasia).sort()).toEqual(["ada", "dan"]);
      respuesta.body.resultados.forEach((colaboradora) =>
        expect(colaboradora).not.toHaveProperty("contactos"),
      );
    });

    test("responde 404 si el proyecto no existe", async () => {
      // Ejecución
      const respuesta = await request(app).get(
        `/proyectos/${idInexistente()}/perfiles/${idInexistente()}/colaboradoras-acordes`,
      );

      // Validación
      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.PROYECTO_NO_ENCONTRADO.code);
    });

    test("responde 404 si el perfil no existe en el proyecto", async () => {
      // Preparación
      const proyecto = await crearProyecto("Web", [perfil(["node"])]);

      // Ejecución
      const respuesta = await request(app).get(
        `/proyectos/${proyecto._id}/perfiles/${idInexistente()}/colaboradoras-acordes`,
      );

      // Validación
      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.PERFIL_NO_ENCONTRADO.code);
    });
  });

  describe("GET /colaboradoras/:id/proyectos-acordes", () => {
    test("devuelve los proyectos activos que requieren sus habilidades", async () => {
      // Preparación
      await crearProyecto("Backend", [perfil(["node"])]);
      await crearProyecto("Datos", [perfil(["python"])]);
      const finalizado = await crearProyecto("Viejo", [perfil(["node"])]);
      await request(app)
        .patch(`/proyectos/${finalizado._id}`)
        .set(authDe(asamblea))
        .send({ finalizado: true })
        .expect(200);
      await crearProyecto("Front", [perfil(["react"], ["node"])]);
      const colaboradora = await crearColaboradora("ada", ["node"]);

      // Ejecución
      const respuesta = await proyectosAcordesDe(colaboradora);

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body.resultados.map((p) => p.titulo)).toEqual(["Backend"]);
      expect(respuesta.body.resultados[0].colectivo).toMatchObject({ nombre: "Asamblea Norte" });
    });

    test("no incluye proyectos con la búsqueda cerrada o la fecha límite vencida", async () => {
      // Preparación
      await crearProyecto("Abierto", [perfil(["node"])]);
      const cerrado = await crearProyecto("Cerrado", [perfil(["node"])]);
      const vencido = await crearProyecto("Vencido", [perfil(["node"])]);
      await ProyectoModel.updateOne({ _id: cerrado._id }, { busquedaCerrada: true });
      await ProyectoModel.updateOne(
        { _id: vencido._id },
        { fechaLimiteBusqueda: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      );
      const colaboradora = await crearColaboradora("eva", ["node"]);

      // Ejecución
      const respuesta = await proyectosAcordesDe(colaboradora);

      // Validación
      expect(respuesta.body.resultados.map((p) => p.titulo)).toEqual(["Abierto"]);
    });

    test("devuelve una lista vacía si no hay proyectos acordes", async () => {
      // Preparación
      await crearProyecto("Backend", [perfil(["node"])]);
      const colaboradora = await crearColaboradora("dan", ["react"]);

      // Ejecución
      const respuesta = await proyectosAcordesDe(colaboradora);

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body.resultados).toEqual([]);
    });

    // Antes respondía 404 para una colaboradora inexistente: ahora solo la dueña pide los suyos
    test("responde 403 si pide los proyectos acordes de otra colaboradora", async () => {
      // Preparación
      const ada = await crearColaboradora("ada", ["node"]);
      const dan = await crearColaboradora("dan", ["react"]);

      // Ejecución
      const respuesta = await request(app)
        .get(`/colaboradoras/${dan.id}/proyectos-acordes`)
        .set(authDe(ada));

      // Validación
      expect(respuesta.status).toBe(403);
    });

    test("responde 401 sin token", async () => {
      // Ejecución
      const respuesta = await request(app).get(
        `/colaboradoras/${idInexistente()}/proyectos-acordes`,
      );

      // Validación
      expect(respuesta.status).toBe(401);
    });
  });
});

import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import { armarEscenario, crearColaboracion, idInexistente } from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { authAdmin, authDe } from "./utils/auth.js";

usarBaseDeDatos();

async function colaboracionDadaDeBaja() {
  const e = await armarEscenario();
  const { colaboracionId } = await crearColaboracion(e);
  // La baja la da la propia colaboradora (requiere su token)
  await request(app).delete(`/colaboraciones/${colaboracionId}`).set(authDe(e.persona)).expect(200);
  return { e, colaboracionId };
}

/**
 * POST /valoraciones logueado como `cuenta` (la persona o el colectivo del escenario).
 * @param {{ keycloackId: string }} cuenta
 * @param {object} body
 */
const valorar = (cuenta, body) => request(app).post("/valoraciones").set(authDe(cuenta)).send(body);

describe("Valoraciones (HTTP)", () => {
  describe("POST /valoraciones", () => {
    test("responde 201 al valorar una colaboración dada de baja", async () => {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();

      const respuesta = await valorar(e.colectivo, {
        colaboracionId,
        puntaje: 5,
        comentario: "  Muy buena colaboración  ",
      });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        colaboracion: colaboracionId,
        evaluador: "colectivo",
        puntaje: 5,
        comentario: "Muy buena colaboración",
      });
    });

    test("el evaluador sale de la cuenta logueada, no del body", async () => {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();

      // La persona intenta hacerse pasar por el colectivo
      const respuesta = await valorar(e.persona, {
        colaboracionId,
        evaluador: "colectivo",
        puntaje: 1,
      });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body.evaluador).toBe("persona");
    });

    test("responde 401 sin token", async () => {
      const { colaboracionId } = await colaboracionDadaDeBaja();

      const respuesta = await request(app)
        .post("/valoraciones")
        .send({ colaboracionId, puntaje: 4 });

      expect(respuesta.status).toBe(401);
    });

    test("responde 403 si quien valora no es parte de la colaboración", async () => {
      const { colaboracionId } = await colaboracionDadaDeBaja();
      const otra = await armarEscenario();

      const otraPersona = await valorar(otra.persona, { colaboracionId, puntaje: 4 });
      const otroColectivo = await valorar(otra.colectivo, { colaboracionId, puntaje: 4 });
      const admin = await request(app)
        .post("/valoraciones")
        .set(authAdmin())
        .send({ colaboracionId, puntaje: 4 });

      expect(otraPersona.status).toBe(403);
      expect(otroColectivo.status).toBe(403);
      expect(admin.status).toBe(403);
    });

    test("responde 400 si la colaboración no finalizó", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      const respuesta = await valorar(e.persona, { colaboracionId, puntaje: 4 });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.VALORACION_COLABORACION_NO_FINALIZADA.code);
    });

    test("responde 400 si la parte ya valoró esa colaboración", async () => {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();
      await valorar(e.persona, { colaboracionId, puntaje: 4 });

      const respuesta = await valorar(e.persona, { colaboracionId, puntaje: 1 });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.VALORACION_EXISTENTE.code);
    });

    test("responde 404 si la colaboración no existe", async () => {
      const e = await armarEscenario();

      const respuesta = await valorar(e.persona, { colaboracionId: idInexistente(), puntaje: 4 });

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });

    test("responde 400 si falta el id de la colaboración", async () => {
      const e = await armarEscenario();

      const respuesta = await valorar(e.persona, { puntaje: 4 });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.VALORACION_COLABORACION_ID_INVALIDO.code);
    });

    test.each([
      [{ puntaje: 6 }, ErrorCatalog.VALORACION_PUNTAJE_RANGO],
      [{ puntaje: 0 }, ErrorCatalog.VALORACION_PUNTAJE_RANGO],
      [{ puntaje: 3.5 }, ErrorCatalog.VALORACION_PUNTAJE_FORMATO],
      [{ puntaje: "5" }, ErrorCatalog.VALORACION_PUNTAJE_FORMATO],
      [{ puntaje: 4, comentario: "a".repeat(501) }, ErrorCatalog.VALORACION_COMENTARIO_LARGO],
      [{ puntaje: 4, comentario: 10 }, ErrorCatalog.VALORACION_COMENTARIO_FORMATO],
    ])("responde 400 ante un body inválido %o", async (body, error) => {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();

      const respuesta = await valorar(e.persona, { colaboracionId, ...body });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(error.code);
    });

    // BUG: `puntaje` usa zod.number sin required_error; si falta, el mensaje de zod ("Required")
    // no existe en el ErrorCatalog, AppError recibe undefined y la API responde 500 en vez de
    // 400 VALORACION_PUNTAJE_REQUERIDO.
    test.failing("responde 400 si falta el puntaje", async () => {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();

      const respuesta = await valorar(e.persona, { colaboracionId });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.VALORACION_PUNTAJE_REQUERIDO.code);
    });
  });

  describe("GET de valoraciones", () => {
    async function conValoracionesCruzadas() {
      const { e, colaboracionId } = await colaboracionDadaDeBaja();
      await valorar(e.colectivo, { colaboracionId, puntaje: 5 }).expect(201);
      await valorar(e.persona, { colaboracionId, puntaje: 2 }).expect(201);
      return e;
    }

    test("GET /personaColaboradora/:id/valoraciones devuelve recibidas o emitidas", async () => {
      const e = await conValoracionesCruzadas();

      const recibidas = await request(app).get(`/personaColaboradora/${e.personaId}/valoraciones`);
      const emitidas = await request(app).get(
        `/personaColaboradora/${e.personaId}/valoraciones?direccion=emitidas`,
      );

      expect(recibidas.status).toBe(200);
      expect(recibidas.body.map((v) => v.puntaje)).toEqual([5]);
      expect(emitidas.status).toBe(200);
      expect(emitidas.body.map((v) => v.puntaje)).toEqual([2]);
    });

    test("GET /colectivo/:id/valoraciones devuelve recibidas o emitidas", async () => {
      const e = await conValoracionesCruzadas();

      const recibidas = await request(app).get(`/colectivo/${e.colectivoId}/valoraciones`);
      const emitidas = await request(app).get(
        `/colectivo/${e.colectivoId}/valoraciones?direccion=emitidas`,
      );

      expect(recibidas.status).toBe(200);
      expect(recibidas.body.map((v) => v.puntaje)).toEqual([2]);
      expect(emitidas.body.map((v) => v.puntaje)).toEqual([5]);
    });

    test("responden 404 si la persona o el colectivo no existen", async () => {
      const persona = await request(app).get(
        `/personaColaboradora/${idInexistente()}/valoraciones`,
      );
      const colectivo = await request(app).get(`/colectivo/${idInexistente()}/valoraciones`);

      expect(persona.status).toBe(404);
      expect(persona.body.code).toBe(ErrorCatalog.COLABORADORA_NO_ENCONTRADA.code);
      expect(colectivo.status).toBe(404);
      expect(colectivo.body.code).toBe(ErrorCatalog.COLECTIVO_NO_ENCONTRADO.code);
    });
  });
});

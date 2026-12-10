import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import {
  armarEscenario,
  crearColectivo,
  crearProyecto,
  idInexistente,
} from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { MensajeModel } from "../../src/schemas/mensajeSchema.js";
import { authDe } from "./utils/auth.js";

usarBaseDeDatos();

const cuerpo = (e, extra = {}) => ({
  colectivoId: e.colectivoId,
  personaColaboradoraId: e.personaId,
  proyectoId: e.proyectoId,
  emisor: "colectivo",
  texto: "Hola, ¿querés sumarte?",
  ...extra,
});

/** Envía el mensaje logueado como `cuenta`: el emisor real sale de la cuenta, no del body. */
const enviar = (body, cuenta) => request(app).post("/mensajes").set(authDe(cuenta)).send(body);

/** Marca la conversación como leída logueado como `cuenta`. */
const marcar = (body, cuenta) => request(app).patch("/mensajes").set(authDe(cuenta)).send(body);

/** Mensaje del colectivo del escenario a su colaboradora. */
const enviarDesdeColectivo = (e, extra) => enviar(cuerpo(e, extra), e.colectivo);

/** Mensaje de la colaboradora del escenario a su colectivo. */
const enviarDesdePersona = (e, extra) =>
  enviar(cuerpo(e, { emisor: "persona", ...extra }), e.persona);

describe("Mensajes (HTTP)", () => {
  describe("POST /mensajes", () => {
    test("el colectivo envía un mensaje: 201", async () => {
      const e = await armarEscenario();

      const respuesta = await enviarDesdeColectivo(e);

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        emisor: "colectivo",
        texto: "Hola, ¿querés sumarte?",
        leido: false,
      });
    });

    test("el emisor se acepta en mayúsculas", async () => {
      const e = await armarEscenario();

      const respuesta = await enviarDesdeColectivo(e, { emisor: "COLECTIVO" });

      expect(respuesta.status).toBe(201);
    });

    test("el emisor sale de la cuenta logueada aunque el body diga otro", async () => {
      // Preparación
      const e = await armarEscenario();

      // Ejecución
      const respuesta = await enviarDesdeColectivo(e, { emisor: "persona" });

      // Validación
      expect(respuesta.status).toBe(201);
      expect(respuesta.body.emisor).toBe("colectivo");
    });

    test("responde 401 sin token", async () => {
      const e = await armarEscenario();

      const respuesta = await request(app).post("/mensajes").send(cuerpo(e));

      expect(respuesta.status).toBe(401);
      expect(await MensajeModel.countDocuments()).toBe(0);
    });

    test("responde 403 si un colectivo escribe en nombre de otro", async () => {
      // Preparación
      const e = await armarEscenario();
      const otro = await crearColectivo();

      // Ejecución
      const respuesta = await enviar(cuerpo(e), otro);

      // Validación
      expect(respuesta.status).toBe(403);
      expect(await MensajeModel.countDocuments()).toBe(0);
    });

    test("la respuesta no expone los datos de contacto de la colaboradora", async () => {
      const e = await armarEscenario({ contactos: [{ tipo: "email", valor: "ana@mail.test" }] });

      const respuesta = await enviarDesdeColectivo(e);

      expect(respuesta.status).toBe(201);
      expect(JSON.stringify(respuesta.body)).not.toContain("ana@mail.test");
    });

    test("responde 403 si la colaboradora bloquea los mensajes internos", async () => {
      const e = await armarEscenario({ bloquearMensajeInterno: true });

      const respuesta = await enviarDesdeColectivo(e);

      expect(respuesta.status).toBe(403);
      expect(respuesta.body.code).toBe(ErrorCatalog.MENSAJE_DESTINATARIA_NO_ACEPTA.code);
    });

    test("responde 403 si el proyecto no pertenece al colectivo", async () => {
      const e = await armarEscenario();
      const otro = await crearColectivo();
      const ajeno = await crearProyecto({
        colectivo: otro,
        perfiles: [{ habilidadesRequeridas: [e.habilidad.codigo] }],
      });

      const respuesta = await enviarDesdeColectivo(e, { proyectoId: ajeno.id });

      expect(respuesta.status).toBe(403);
      expect(respuesta.body.code).toBe(
        ErrorCatalog.MENSAJE_COLECTIVO_NO_COINCIDE_CON_PROYECTO.code,
      );
    });

    test("la colaboradora sin conversación previa recibe 403", async () => {
      const e = await armarEscenario();

      const respuesta = await enviarDesdePersona(e);

      expect(respuesta.status).toBe(403);
      expect(respuesta.body.code).toBe(ErrorCatalog.MENSAJE_SIN_CONVERSACION_PREVIA.code);
    });

    test("la colaboradora responde con conversación previa: 201", async () => {
      const e = await armarEscenario();
      await enviarDesdeColectivo(e);

      const respuesta = await enviarDesdePersona(e, { texto: "¡Sí!" });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body.emisor).toBe("persona");
    });

    test.each([
      ["colectivoId", ErrorCatalog.MENSAJE_COLECTIVO_REQUERIDO],
      ["personaColaboradoraId", ErrorCatalog.MENSAJE_PERSONA_COLABORADORA_REQUERIDO],
      ["proyectoId", ErrorCatalog.MENSAJE_PROYECTO_REQUERIDO],
      ["texto", ErrorCatalog.MENSAJE_TEXTO_REQUERIDO],
    ])("responde 400 si falta %s", async (campo, error) => {
      const e = await armarEscenario();
      const body = cuerpo(e);
      delete body[campo];

      const respuesta = await enviar(body, e.colectivo);

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(error.code);
    });

    test("responde 400 si el texto está vacío o no es texto", async () => {
      const e = await armarEscenario();

      const vacio = await enviarDesdeColectivo(e, { texto: "" });
      const numero = await enviarDesdeColectivo(e, { texto: 42 });

      expect(vacio.status).toBe(400);
      expect(vacio.body.code).toBe(ErrorCatalog.MENSAJE_TEXTO_REQUERIDO.code);
      expect(numero.status).toBe(400);
      expect(numero.body.code).toBe(ErrorCatalog.MENSAJE_TEXTO_FORMATO.code);
    });

    test("responde 400 si el emisor no es colectivo ni persona", async () => {
      const e = await armarEscenario();

      const respuesta = await enviarDesdeColectivo(e, { emisor: "admin" });

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.MENSAJE_EMISOR_INVALIDO.code);
    });

    test("responde 400 si falta el emisor", async () => {
      const e = await armarEscenario();
      const body = cuerpo(e);
      delete body.emisor;

      const respuesta = await enviar(body, e.colectivo);

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe("ERR-VAL-806");
    });

    test("responde 404 si el colectivo no existe", async () => {
      const e = await armarEscenario();

      // La colaboradora escribe a un colectivo inexistente (un colectivo logueado sería otro id: 403)
      const respuesta = await enviarDesdePersona(e, { colectivoId: idInexistente() });

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLECTIVO_NO_ENCONTRADO.code);
    });
  });

  describe("GET de conversaciones", () => {
    test("GET /colectivos/:id/mensajes y GET /colaboradoras/:id/mensajes muestran la conversación", async () => {
      // Preparación
      const e = await armarEscenario();
      await enviarDesdeColectivo(e, { texto: "Primero" });
      await enviarDesdePersona(e, { texto: "Segundo" });

      // Ejecución
      const delColectivo = await request(app)
        .get(`/colectivos/${e.colectivoId}/mensajes`)
        .set(authDe(e.colectivo));
      const deLaColaboradora = await request(app)
        .get(`/colaboradoras/${e.personaId}/mensajes`)
        .set(authDe(e.persona));

      // Validación
      expect(delColectivo.status).toBe(200);
      expect(delColectivo.body.map((m) => m.texto)).toEqual(["Primero", "Segundo"]);
      expect(deLaColaboradora.status).toBe(200);
      expect(deLaColaboradora.body.map((m) => m.texto)).toEqual(["Primero", "Segundo"]);
    });

    test("responden 403 si se piden las conversaciones de otra cuenta", async () => {
      // Preparación
      const e = await armarEscenario();
      const otro = await armarEscenario();

      // Ejecución
      const colectivo = await request(app)
        .get(`/colectivos/${e.colectivoId}/mensajes`)
        .set(authDe(otro.colectivo));
      const colaboradora = await request(app)
        .get(`/colaboradoras/${e.personaId}/mensajes`)
        .set(authDe(otro.persona));

      // Validación
      expect(colectivo.status).toBe(403);
      expect(colaboradora.status).toBe(403);
    });
  });

  describe("PATCH /mensajes (marcar leídos)", () => {
    const lectura = (e, extra = {}) => ({
      colectivoId: e.colectivoId,
      personaColaboradoraId: e.personaId,
      proyectoId: e.proyectoId,
      lector: "persona",
      leido: true,
      ...extra,
    });

    test("la colaboradora marca como leídos los mensajes del colectivo", async () => {
      const e = await armarEscenario();
      await enviarDesdeColectivo(e);
      await enviarDesdeColectivo(e);

      const respuesta = await marcar(lectura(e), e.persona);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual({ actualizados: 2 });
      expect(await MensajeModel.countDocuments({ leido: true })).toBe(2);
    });

    test("responde 400 si falta el lector o es inválido", async () => {
      const e = await armarEscenario();
      const sinLector = lectura(e);
      delete sinLector.lector;

      const faltante = await marcar(sinLector, e.persona);
      const invalido = await marcar(lectura(e, { lector: "admin" }), e.persona);

      expect(faltante.status).toBe(400);
      expect(faltante.body.code).toBe(ErrorCatalog.MENSAJE_LECTOR_REQUERIDO.code);
      expect(invalido.status).toBe(400);
      expect(invalido.body.code).toBe(ErrorCatalog.MENSAJE_LECTOR_INVALIDO.code);
    });

    // BUG: `leido: zod.boolean()` no define un código del catálogo; el mensaje de zod no existe
    // en ErrorCatalog, AppError recibe undefined y la API responde 500 en vez de 400.
    test.failing("responde 400 si falta el campo leido", async () => {
      const e = await armarEscenario();
      const body = lectura(e);
      delete body.leido;

      const respuesta = await marcar(body, e.persona);

      expect(respuesta.status).toBe(400);
    });
  });
});

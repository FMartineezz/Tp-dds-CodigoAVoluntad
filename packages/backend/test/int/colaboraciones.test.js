import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import {
  armarEscenario,
  crearColaboracion,
  crearColaboradora,
  crearProyecto,
  idInexistente,
  sembrarDenuncia,
} from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { ColaboracionModel } from "../../src/schemas/colaboracionSchema.js";
import { authDe } from "./utils/auth.js";

usarBaseDeDatos();

/** Da de baja la colaboración logueada como `cuenta` (una colaboradora o un colectivo). */
const darDeBaja = (colaboracionId, cuenta) =>
  request(app).delete(`/colaboraciones/${colaboracionId}`).set(authDe(cuenta));

describe("Colaboraciones (HTTP)", () => {
  describe("GET /colaboraciones", () => {
    test("responde 200 con las colaboraciones activas", async () => {
      // Preparación
      const e = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [e.habilidad.codigo] });
      await crearColaboracion(e);
      const { colaboracionId } = await crearColaboracion(e, { persona: otra });
      await darDeBaja(colaboracionId, otra).expect(200);

      // Ejecución
      const respuesta = await request(app).get("/colaboraciones");

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(1);
      expect(respuesta.body[0].personaColaboradora._id).toBe(e.personaId);
      expect(respuesta.body[0].proyecto._id).toBe(e.proyectoId);
    });

    test("responde una lista vacía si no hay colaboraciones", async () => {
      const respuesta = await request(app).get("/colaboraciones");

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual([]);
    });
  });

  describe("GET /colaboraciones/:id", () => {
    test("responde 200 con la colaboración", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      const respuesta = await request(app).get(`/colaboraciones/${colaboracionId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toMatchObject({ _id: colaboracionId, activo: true, anonima: false });
    });

    test("en una colaboración anónima no devuelve la persona", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e, { anonima: true });

      const respuesta = await request(app).get(`/colaboraciones/${colaboracionId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body.personaColaboradora).toBeNull();
    });

    test("responde 404 si no existe", async () => {
      const respuesta = await request(app).get(`/colaboraciones/${idInexistente()}`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });
  });

  describe("DELETE /colaboraciones/:id", () => {
    test("responde 200 y hace una baja lógica", async () => {
      // Preparación
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      // Ejecución
      const respuesta = await darDeBaja(colaboracionId, e.persona);

      // Validación
      expect(respuesta.status).toBe(200);
      const guardada = await ColaboracionModel.findById(colaboracionId).lean();
      expect(guardada.activo).toBe(false);
      expect(guardada.fechaBaja).toBeInstanceOf(Date);
      const detalle = await request(app).get(`/colaboraciones/${colaboracionId}`);
      expect(detalle.status).toBe(200);
      expect(detalle.body.activo).toBe(false);
    });

    test("la baja es permanente: un segundo DELETE responde 409", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);
      await darDeBaja(colaboracionId, e.persona);

      const respuesta = await darDeBaja(colaboracionId, e.persona);

      expect(respuesta.status).toBe(409);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_YA_DADA_DE_BAJA.code);
    });

    test("la baja es permanente: la persona no puede volver a postularse al perfil", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);
      await darDeBaja(colaboracionId, e.persona);

      const respuesta = await request(app)
        .post(`/proyectos/${e.proyectoId}/perfiles/${e.perfilId}/postulaciones`)
        .set(authDe(e.persona))
        .send({ personaColaboradoraId: e.personaId });

      expect(respuesta.status).toBe(409);
      expect(respuesta.body.code).toBe(ErrorCatalog.POSTULACION_DUPLICADA.code);
    });

    test("libera el cupo del perfil para aceptar otra postulación", async () => {
      // Preparación
      const e = await armarEscenario({ cantidadMaxima: 1 });
      const otra = await crearColaboradora({ habilidades: [e.habilidad.codigo] });
      const { colaboracionId } = await crearColaboracion(e);
      const { body: pendiente } = await request(app)
        .post(`/proyectos/${e.proyectoId}/perfiles/${e.perfilId}/postulaciones`)
        .set(authDe(otra))
        .send({ personaColaboradoraId: otra.id });
      const sinCupo = await request(app)
        .patch(`/postulaciones/${pendiente.id}`)
        .set(authDe(e.colectivo))
        .send({ estado: "aceptada" });

      // Ejecución
      await darDeBaja(colaboracionId, e.persona);
      const conCupo = await request(app)
        .patch(`/postulaciones/${pendiente.id}`)
        .set(authDe(e.colectivo))
        .send({ estado: "aceptada" });

      // Validación
      expect(sinCupo.status).toBe(409);
      expect(sinCupo.body.code).toBe(ErrorCatalog.COLABORACION_CUPO_COMPLETO.code);
      expect(conCupo.status).toBe(200);
      expect(conCupo.body.estado).toBe("aceptada");
    });

    test("responde 404 si no existe", async () => {
      const e = await armarEscenario();

      const respuesta = await darDeBaja(idInexistente(), e.persona);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });

    test("responde 404 si el id no tiene formato válido", async () => {
      const e = await armarEscenario();

      const respuesta = await darDeBaja("no-es-un-id", e.persona);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });
  });

  describe("DELETE /colaboraciones/:id (quién la da de baja)", () => {
    test("registra que la baja la dio el colectivo cuando la pide el colectivo", async () => {
      // Preparación
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      // Ejecución
      const respuesta = await darDeBaja(colaboracionId, e.colectivo);

      // Validación
      expect(respuesta.status).toBe(200);
      const guardada = await ColaboracionModel.findById(colaboracionId).lean();
      expect(guardada).toMatchObject({ activo: false, bajaPor: "colectivo" });
    });

    test("registra que la baja la dio la persona cuando la pide ella", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      const respuesta = await darDeBaja(colaboracionId, e.persona);

      expect(respuesta.status).toBe(200);
      const guardada = await ColaboracionModel.findById(colaboracionId).lean();
      expect(guardada).toMatchObject({ activo: false, bajaPor: "persona" });
    });

    test("responde 401 sin token", async () => {
      const e = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      const respuesta = await request(app).delete(`/colaboraciones/${colaboracionId}`);

      expect(respuesta.status).toBe(401);
    });

    test("responde 403 si quien la pide no participa de la colaboración", async () => {
      // Preparación
      const e = await armarEscenario();
      const otro = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(e);

      // Ejecución
      const deOtraPersona = await darDeBaja(colaboracionId, otro.persona);
      const deOtroColectivo = await darDeBaja(colaboracionId, otro.colectivo);

      // Validación
      expect(deOtraPersona.status).toBe(403);
      expect(deOtroColectivo.status).toBe(403);
      const guardada = await ColaboracionModel.findById(colaboracionId).lean();
      expect(guardada.activo).toBe(true);
    });
  });

  describe("GET /colaboradoras/:id/colaboraciones", () => {
    test("devuelve su historial completo: activas, dadas de baja y anónimas", async () => {
      // Preparación
      const e = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [e.habilidad.codigo] });
      const { colaboracionId } = await crearColaboracion(e, { anonima: true });
      await darDeBaja(colaboracionId, e.persona).expect(200);
      await crearColaboracion(e, { persona: otra });

      // Ejecución
      const respuesta = await request(app).get(`/colaboradoras/${e.personaId}/colaboraciones`);

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(1);
      expect(respuesta.body[0]).toMatchObject({
        _id: colaboracionId,
        anonima: true,
        activo: false,
        bajaPor: "persona",
        proyecto: { _id: e.proyectoId, titulo: e.proyecto.titulo },
      });
      expect(respuesta.body[0].proyecto.colectivo).toMatchObject({ _id: e.colectivoId });
    });

    test("cada colaboración dice si ya fue denunciada", async () => {
      // Preparación: la misma persona en dos proyectos del MISMO colectivo, y solo una
      // denuncia (la denuncia es por colaboración, no por colectivo)
      const e = await armarEscenario();
      const { colaboracionId: denunciada } = await crearColaboracion(e);
      const otroProyecto = await crearProyecto({
        colectivo: e.colectivo,
        perfiles: [{ habilidadesRequeridas: [e.habilidad.codigo] }],
      });
      const { colaboracionId: sinDenuncia } = await crearColaboracion({
        ...e,
        proyectoId: otroProyecto.id,
        perfilId: otroProyecto.perfiles[0].id,
      });
      await sembrarDenuncia(e.colectivoId, denunciada);

      // Ejecución
      const respuesta = await request(app).get(`/colaboradoras/${e.personaId}/colaboraciones`);

      // Validación
      expect(respuesta.status).toBe(200);
      const porId = Object.fromEntries(respuesta.body.map((c) => [c._id, c.denunciada]));
      expect(porId).toEqual({ [denunciada]: true, [sinDenuncia]: false });
    });

    test("responde 404 si la colaboradora no existe", async () => {
      const respuesta = await request(app).get(`/colaboradoras/${idInexistente()}/colaboraciones`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORADORA_NO_ENCONTRADA.code);
    });
  });

  describe("GET /proyectos/:id/colaboraciones", () => {
    test("devuelve el equipo y oculta a la persona en las anónimas", async () => {
      // Preparación
      const e = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [e.habilidad.codigo] });
      await crearColaboracion(e);
      await crearColaboracion(e, { persona: otra, anonima: true });

      // Ejecución
      const respuesta = await request(app).get(`/proyectos/${e.proyectoId}/colaboraciones`);

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(2);
      const anonima = respuesta.body.find((c) => c.anonima);
      const publica = respuesta.body.find((c) => !c.anonima);
      expect(anonima.personaColaboradora).toBeNull();
      expect(publica.personaColaboradora._id).toBe(e.personaId);
    });

    test("responde 404 si el proyecto no existe", async () => {
      const respuesta = await request(app).get(`/proyectos/${idInexistente()}/colaboraciones`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.PROYECTO_NO_ENCONTRADO.code);
    });
  });
});

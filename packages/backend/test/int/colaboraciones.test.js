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

usarBaseDeDatos();

describe("Colaboraciones (HTTP)", () => {
  describe("GET /colaboraciones", () => {
    test("responde 200 con las colaboraciones activas", async () => {
      // Preparación
      const escenario = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [escenario.habilidad.codigo] });
      await crearColaboracion(escenario);
      const { colaboracionId } = await crearColaboracion(escenario, { persona: otra });
      await request(app).delete(`/colaboraciones/${colaboracionId}`);

      // Ejecución
      const respuesta = await request(app).get("/colaboraciones");

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(1);
      expect(respuesta.body[0].personaColaboradora._id).toBe(escenario.personaId);
      expect(respuesta.body[0].proyecto._id).toBe(escenario.proyectoId);
    });

    test("responde una lista vacía si no hay colaboraciones", async () => {
      const respuesta = await request(app).get("/colaboraciones");

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual([]);
    });
  });

  describe("GET /colaboraciones/:id", () => {
    test("responde 200 con la colaboración", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      const respuesta = await request(app).get(`/colaboraciones/${colaboracionId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toMatchObject({ _id: colaboracionId, activo: true, anonima: false });
    });

    test("en una colaboración anónima no devuelve la persona", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario, { anonima: true });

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
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      // Ejecución
      const respuesta = await request(app).delete(`/colaboraciones/${colaboracionId}`);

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
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      await request(app).delete(`/colaboraciones/${colaboracionId}`);

      const respuesta = await request(app).delete(`/colaboraciones/${colaboracionId}`);

      expect(respuesta.status).toBe(409);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_YA_DADA_DE_BAJA.code);
    });

    test("la baja es permanente: la persona no puede volver a postularse al perfil", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      await request(app).delete(`/colaboraciones/${colaboracionId}`);

      const respuesta = await request(app)
        .post(`/proyectos/${escenario.proyectoId}/perfiles/${escenario.perfilId}/postulaciones`)
        .send({ personaColaboradoraId: escenario.personaId });

      expect(respuesta.status).toBe(409);
      expect(respuesta.body.code).toBe(ErrorCatalog.POSTULACION_DUPLICADA.code);
    });

    test("libera el cupo del perfil para aceptar otra postulación", async () => {
      // Preparación
      const escenario = await armarEscenario({ cantidadMaxima: 1 });
      const otra = await crearColaboradora({ habilidades: [escenario.habilidad.codigo] });
      const { colaboracionId } = await crearColaboracion(escenario);
      const { body: pendiente } = await request(app)
        .post(`/proyectos/${escenario.proyectoId}/perfiles/${escenario.perfilId}/postulaciones`)
        .send({ personaColaboradoraId: otra.id });
      const sinCupo = await request(app)
        .patch(`/postulaciones/${pendiente.id}`)
        .send({ estado: "aceptada" });

      // Ejecución
      await request(app).delete(`/colaboraciones/${colaboracionId}`);
      const conCupo = await request(app)
        .patch(`/postulaciones/${pendiente.id}`)
        .send({ estado: "aceptada" });

      // Validación
      expect(sinCupo.status).toBe(409);
      expect(sinCupo.body.code).toBe(ErrorCatalog.COLABORACION_CUPO_COMPLETO.code);
      expect(conCupo.status).toBe(200);
      expect(conCupo.body.estado).toBe("aceptada");
    });

    test("responde 404 si no existe", async () => {
      const respuesta = await request(app).delete(`/colaboraciones/${idInexistente()}`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });

    test("responde 404 si el id no tiene formato válido", async () => {
      const respuesta = await request(app).delete("/colaboraciones/no-es-un-id");

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });
  });

  describe("DELETE /colaboraciones/:id?por=", () => {
    test("registra quién dio la baja", async () => {
      // Preparación
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      // Ejecución
      const respuesta = await request(app).delete(
        `/colaboraciones/${colaboracionId}?por=colectivo`,
      );

      // Validación
      expect(respuesta.status).toBe(200);
      const guardada = await ColaboracionModel.findById(colaboracionId).lean();
      expect(guardada).toMatchObject({ activo: false, bajaPor: "colectivo" });
    });

    test("responde 400 si `por` no es persona ni colectivo", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      const respuesta = await request(app).delete(`/colaboraciones/${colaboracionId}?por=nadie`);

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_ORIGEN_BAJA_INVALIDO.code);
    });
  });

  describe("GET /colaboradoras/:id/colaboraciones", () => {
    test("devuelve su historial completo: activas, dadas de baja y anónimas", async () => {
      // Preparación
      const escenario = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [escenario.habilidad.codigo] });
      const { colaboracionId } = await crearColaboracion(escenario, { anonima: true });
      await request(app).delete(`/colaboraciones/${colaboracionId}?por=persona`);
      await crearColaboracion(escenario, { persona: otra });

      // Ejecución
      const respuesta = await request(app).get(
        `/colaboradoras/${escenario.personaId}/colaboraciones`,
      );

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(1);
      expect(respuesta.body[0]).toMatchObject({
        _id: colaboracionId,
        anonima: true,
        activo: false,
        bajaPor: "persona",
        proyecto: { _id: escenario.proyectoId, titulo: escenario.proyecto.titulo },
      });
      expect(respuesta.body[0].proyecto.colectivo).toMatchObject({ _id: escenario.colectivoId });
    });

    test("cada colaboración dice si ya fue denunciada", async () => {
      // Preparación: la misma persona en dos proyectos del MISMO colectivo, y solo una
      // denuncia (la denuncia es por colaboración, no por colectivo)
      const escenario = await armarEscenario();
      const { colaboracionId: denunciada } = await crearColaboracion(escenario);
      const otroProyecto = await crearProyecto({
        colectivo: escenario.colectivo,
        perfiles: [{ habilidadesRequeridas: [escenario.habilidad.codigo] }],
      });
      const { colaboracionId: sinDenuncia } = await crearColaboracion({
        ...escenario,
        proyectoId: otroProyecto.id,
        perfilId: otroProyecto.perfiles[0].id,
      });
      await sembrarDenuncia(escenario.colectivoId, denunciada);

      // Ejecución
      const respuesta = await request(app).get(
        `/colaboradoras/${escenario.personaId}/colaboraciones`,
      );

      // Validación
      expect(respuesta.status).toBe(200);
      const porId = Object.fromEntries(
        respuesta.body.map((colaboracion) => [colaboracion._id, colaboracion.denunciada]),
      );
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
      const escenario = await armarEscenario();
      const otra = await crearColaboradora({ habilidades: [escenario.habilidad.codigo] });
      await crearColaboracion(escenario);
      await crearColaboracion(escenario, { persona: otra, anonima: true });

      // Ejecución
      const respuesta = await request(app).get(`/proyectos/${escenario.proyectoId}/colaboraciones`);

      // Validación
      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(2);
      const anonima = respuesta.body.find((colaboracion) => colaboracion.anonima);
      const publica = respuesta.body.find((colaboracion) => !colaboracion.anonima);
      expect(anonima.personaColaboradora).toBeNull();
      expect(publica.personaColaboradora._id).toBe(escenario.personaId);
    });

    test("responde 404 si el proyecto no existe", async () => {
      const respuesta = await request(app).get(`/proyectos/${idInexistente()}/colaboraciones`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.PROYECTO_NO_ENCONTRADO.code);
    });
  });
});

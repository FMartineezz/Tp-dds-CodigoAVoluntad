import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import {
  armarEscenario,
  crearColaboracion,
  idInexistente,
  sembrarDenuncia,
} from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";

usarBaseDeDatos();

const denunciar = (colaboracionId, body = { descripcion: "Trato inadecuado" }) =>
  request(app).post(`/colaboraciones/${colaboracionId}/denuncia`).send(body);

describe("Denuncias (HTTP)", () => {
  describe("POST /colaboraciones/:id/denuncia", () => {
    test("responde 201 con la denuncia pendiente y el Location administrativo", async () => {
      // Preparación
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      // Ejecución
      const respuesta = await denunciar(colaboracionId);

      // Validación
      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        descripcion: "Trato inadecuado",
        estado: "pendiente",
        colaboracionId,
      });
      expect(respuesta.headers.location).toBe(`/admin/denuncias/${respuesta.body.id}`);
    });

    test("responde 409 si la colaboración ya fue denunciada", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      await sembrarDenuncia(escenario.colectivoId, colaboracionId);

      const respuesta = await denunciar(colaboracionId);

      expect(respuesta.status).toBe(409);
      expect(respuesta.body.code).toBe(ErrorCatalog.DENUNCIA_DUPLICADA.code);
    });

    test("responde 400 si falta la descripción o está vacía", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);

      const sinDescripcion = await denunciar(colaboracionId, {});
      const vacia = await denunciar(colaboracionId, { descripcion: "   " });

      expect(sinDescripcion.status).toBe(400);
      expect(sinDescripcion.body.code).toBe(ErrorCatalog.DENUNCIA_DESCRIPCION_REQUERIDA.code);
      expect(vacia.status).toBe(400);
      expect(vacia.body.code).toBe(ErrorCatalog.DENUNCIA_DESCRIPCION_REQUERIDA.code);
    });

    test("responde 404 si la colaboración no existe", async () => {
      const respuesta = await denunciar(idInexistente());

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.COLABORACION_NO_ENCONTRADA.code);
    });
  });

  describe("rutas administrativas", () => {
    test("GET /admin/denuncias lista y filtra por estado", async () => {
      // Preparación
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      const denunciaId = await sembrarDenuncia(escenario.colectivoId, colaboracionId);

      // Ejecución
      const todas = await request(app).get("/admin/denuncias");
      const pendientes = await request(app).get("/admin/denuncias?estado=pendiente");
      const resueltas = await request(app).get("/admin/denuncias?estado=resuelta");

      // Validación
      expect(todas.status).toBe(200);
      expect(todas.body).toHaveLength(1);
      expect(todas.body[0]).toMatchObject({
        _id: denunciaId,
        colectivoId: escenario.colectivoId,
        colectivoNombre: escenario.colectivo.nombre,
        colaboracionId,
      });
      expect(pendientes.body).toHaveLength(1);
      expect(resueltas.body).toHaveLength(0);
    });

    test("GET /admin/denuncias?colectivoId filtra por colectivo", async () => {
      const e1 = await armarEscenario();
      const e2 = await armarEscenario();
      await sembrarDenuncia(e1.colectivoId, (await crearColaboracion(e1)).colaboracionId);
      await sembrarDenuncia(e2.colectivoId, (await crearColaboracion(e2)).colaboracionId);

      const respuesta = await request(app).get(`/admin/denuncias?colectivoId=${e1.colectivoId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveLength(1);
      expect(respuesta.body[0].colectivoId).toBe(e1.colectivoId);
    });

    test("GET /admin/denuncias/:id devuelve el detalle con la colaboración", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      const denunciaId = await sembrarDenuncia(escenario.colectivoId, colaboracionId, {
        descripcion: "Trato inadecuado",
      });

      const respuesta = await request(app).get(`/admin/denuncias/${denunciaId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body.descripcion).toBe("Trato inadecuado");
      expect(respuesta.body.colaboracion._id).toBe(colaboracionId);
      expect(respuesta.body.colectivoActivo).toBe(true);
    });

    test("GET /admin/denuncias/:id avisa si el colectivo ya está dado de baja", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      const denunciaId = await sembrarDenuncia(escenario.colectivoId, colaboracionId);
      await request(app).delete(`/colectivos/${escenario.colectivoId}`).expect(204);

      const respuesta = await request(app).get(`/admin/denuncias/${denunciaId}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body.colectivoActivo).toBe(false);
    });

    test("GET /admin/denuncias/:id responde 404 si no existe", async () => {
      const respuesta = await request(app).get(`/admin/denuncias/${idInexistente()}`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.DENUNCIA_NO_ENCONTRADA.code);
    });

    test("PATCH /admin/denuncias/:id/estado cambia el estado", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      const denunciaId = await sembrarDenuncia(escenario.colectivoId, colaboracionId);

      const respuesta = await request(app)
        .patch(`/admin/denuncias/${denunciaId}/estado`)
        .send({ estado: "Descartada" });

      expect(respuesta.status).toBe(200);
      expect(respuesta.body.estado).toBe("descartada");
    });

    test("PATCH /admin/denuncias/:id/estado valida el estado", async () => {
      const escenario = await armarEscenario();
      const { colaboracionId } = await crearColaboracion(escenario);
      const denunciaId = await sembrarDenuncia(escenario.colectivoId, colaboracionId);

      const sinEstado = await request(app).patch(`/admin/denuncias/${denunciaId}/estado`).send({});
      const invalido = await request(app)
        .patch(`/admin/denuncias/${denunciaId}/estado`)
        .send({ estado: "pendiente" });

      expect(sinEstado.status).toBe(400);
      expect(sinEstado.body.code).toBe(ErrorCatalog.DENUNCIA_ESTADO_REQUERIDO.code);
      expect(invalido.status).toBe(400);
      expect(invalido.body.code).toBe(ErrorCatalog.DENUNCIA_ESTADO_INVALIDO.code);
    });

    test("PATCH /admin/denuncias/:id/estado responde 404 si no existe", async () => {
      const respuesta = await request(app)
        .patch(`/admin/denuncias/${idInexistente()}/estado`)
        .send({ estado: "resuelta" });

      expect(respuesta.status).toBe(404);
      expect(respuesta.body.code).toBe(ErrorCatalog.DENUNCIA_NO_ENCONTRADA.code);
    });
  });
});

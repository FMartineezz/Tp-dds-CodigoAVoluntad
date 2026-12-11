import request from "supertest";
import sharp from "sharp";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import {
  crearColaboradora,
  crearColectivo,
  crearHabilidad,
  idInexistente,
} from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { authDe } from "./utils/auth.js";

usarBaseDeDatos();

// Una foto de verdad (rectangular y en PNG), para ver que el backend la recorta y la pasa a JPG
const IMAGEN = await sharp({
  create: { width: 800, height: 600, channels: 3, background: "#e85d2a" },
})
  .png()
  .toBuffer();

/**
 * Sube la foto de la cuenta con su propio token (o con el de `como`, si lo pasás).
 * @param {string} ruta "colectivos" o "colaboradoras".
 * @param {{ id: string, keycloackId: string }} cuenta
 */
const subir = (ruta, cuenta, cuerpo = IMAGEN, tipo = "image/jpeg", como = cuenta) =>
  request(app)
    .put(`/${ruta}/${cuenta.id}/foto`)
    .set(authDe(como))
    .set("Content-Type", tipo)
    .send(cuerpo);

/**
 * Borra la foto de la cuenta con el token de `como` (por defecto, la misma cuenta).
 * @param {string} ruta
 * @param {{ id: string, keycloackId: string }} cuenta
 */
const borrarFoto = (ruta, cuenta, como = cuenta) =>
  request(app).delete(`/${ruta}/${cuenta.id}/foto`).set(authDe(como));

// Lo mismo vale para colectivos y para colaboradoras
const RECURSOS = [
  { ruta: "colectivos", crear: crearColectivo, noEncontrado: ErrorCatalog.COLECTIVO_NO_ENCONTRADO },
  {
    ruta: "colaboradoras",
    // Una colaboradora tiene que tener al menos una habilidad
    crear: async () => crearColaboradora({ habilidades: [(await crearHabilidad()).codigo] }),
    noEncontrado: ErrorCatalog.COLABORADORA_NO_ENCONTRADA,
  },
];

describe.each(RECURSOS)("Foto de perfil de $ruta", ({ ruta, crear, noEncontrado }) => {
  test("PUT guarda la foto y GET la devuelve con su tipo", async () => {
    // Preparación
    const cuenta = await crear();

    // Ejecución
    const subida = await subir(ruta, cuenta);
    const foto = await request(app).get(`/${ruta}/${cuenta.id}/foto`);

    // Validación
    expect(subida.status).toBe(200);
    expect(subida.body.fotoSubida).toBeDefined();
    expect(foto.status).toBe(200);
    expect(foto.headers["content-type"]).toBe("image/jpeg");
  });

  test("PUT guarda la foto comprimida: JPG cuadrado de 256×256", async () => {
    const cuenta = await crear();
    await subir(ruta, cuenta, IMAGEN, "image/png");

    const foto = await request(app).get(`/${ruta}/${cuenta.id}/foto`);
    const { format, width, height } = await sharp(foto.body).metadata();

    expect({ format, width, height }).toEqual({ format: "jpeg", width: 256, height: 256 });
    expect(foto.body.length).toBeLessThan(IMAGEN.length);
  });

  test("PUT rechaza bytes que no son una imagen (400)", async () => {
    const cuenta = await crear();

    const respuesta = await subir(ruta, cuenta, Buffer.from("no soy una foto"));

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.code).toBe(ErrorCatalog.FOTO_TIPO_INVALIDO.code);
  });

  test("el GET de la cuenta trae fotoSubida pero no los bytes", async () => {
    const cuenta = await crear();
    await subir(ruta, cuenta);

    const respuesta = await request(app).get(`/${ruta}/${cuenta.id}`);

    expect(respuesta.body.fotoSubida).toBeDefined();
    expect(respuesta.body.fotoArchivo).toBeUndefined();
  });

  test("PUT rechaza lo que no es JPG, PNG o WebP (400)", async () => {
    const cuenta = await crear();

    const respuesta = await subir(ruta, cuenta, "<svg></svg>", "image/svg+xml");

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.code).toBe(ErrorCatalog.FOTO_TIPO_INVALIDO.code);
  });

  test("PUT rechaza una foto vacía (400)", async () => {
    const cuenta = await crear();

    const respuesta = await subir(ruta, cuenta, Buffer.alloc(0));

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.code).toBe(ErrorCatalog.FOTO_TIPO_INVALIDO.code);
  });

  test("PUT rechaza una foto de más de 10 MB (413)", async () => {
    const cuenta = await crear();

    const respuesta = await subir(ruta, cuenta, Buffer.alloc(11 * 1024 * 1024));

    expect(respuesta.status).toBe(413);
    expect(respuesta.body.code).toBe(ErrorCatalog.FOTO_MUY_GRANDE.code);
  });

  test("GET responde 404 si nunca subió una foto", async () => {
    const cuenta = await crear();

    const respuesta = await request(app).get(`/${ruta}/${cuenta.id}/foto`);

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.code).toBe(ErrorCatalog.FOTO_NO_ENCONTRADA.code);
  });

  test("DELETE borra la foto", async () => {
    const cuenta = await crear();
    await subir(ruta, cuenta);

    const borrado = await borrarFoto(ruta, cuenta);
    const foto = await request(app).get(`/${ruta}/${cuenta.id}/foto`);
    const datos = await request(app).get(`/${ruta}/${cuenta.id}`);

    expect(borrado.status).toBe(204);
    expect(foto.status).toBe(404);
    expect(datos.body.fotoSubida).toBeNull();
  });

  test("GET responde 404 si la cuenta no existe", async () => {
    // Ejecución
    const foto = await request(app).get(`/${ruta}/${idInexistente()}/foto`);

    // Validación
    expect(foto.status).toBe(404);
    expect(foto.body.code).toBe(noEncontrado.code);
  });

  test("PUT y DELETE responden 401 sin token", async () => {
    // Preparación
    const cuenta = await crear();

    // Ejecución
    const subida = await request(app)
      .put(`/${ruta}/${cuenta.id}/foto`)
      .set("Content-Type", "image/jpeg")
      .send(IMAGEN);
    const borrado = await request(app).delete(`/${ruta}/${cuenta.id}/foto`);

    // Validación
    expect(subida.status).toBe(401);
    expect(borrado.status).toBe(401);
  });

  test("otra cuenta del mismo tipo no puede cambiar ni borrar la foto (403)", async () => {
    // Preparación
    const cuenta = await crear();
    const otra = await crear();
    await subir(ruta, cuenta);

    // Ejecución
    const subida = await subir(ruta, cuenta, IMAGEN, "image/jpeg", otra);
    const borrado = await borrarFoto(ruta, cuenta, otra);

    // Validación
    expect(subida.status).toBe(403);
    expect(borrado.status).toBe(403);
    const foto = await request(app).get(`/${ruta}/${cuenta.id}/foto`);
    expect(foto.status).toBe(200);
  });

  test("la baja de la cuenta borra su foto", async () => {
    const cuenta = await crear();
    await subir(ruta, cuenta);

    await request(app).delete(`/${ruta}/${cuenta.id}`).set(authDe(cuenta)).expect(204);
    const foto = await request(app).get(`/${ruta}/${cuenta.id}/foto`);

    expect(foto.status).toBe(404);
  });
});

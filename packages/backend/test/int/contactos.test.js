import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import {
  armarEscenario,
  crearColaboracion,
  crearColectivo,
  idInexistente,
} from "../utils/escenarios.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";
import { authAdmin, authDe } from "./utils/auth.js";

usarBaseDeDatos();

/**
 * Pide los contactos de una persona con la cuenta que le pases.
 * @param {string} personaId
 * @param {object} [auth] Header Authorization (sin él, va sin token).
 */
const pedirContactos = (personaId, auth = {}) =>
  request(app).get(`/colaboradoras/${personaId}/contactos`).set(auth);

// Las reglas de acceso se prueban en el service; acá que la ruta esté bien conectada con el token
describe("GET /colaboradoras/:id/contactos (HTTP)", () => {
  const contactos = [{ tipo: "email", valor: "ana@mail.com" }];

  test("la dueña recibe 200 con sus contactos", async () => {
    // Preparación
    const { personaId, persona } = await armarEscenario({ contactos });

    // Ejecución
    const respuesta = await pedirContactos(personaId, authDe(persona));

    // Validación
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual(contactos);
  });

  test("un colectivo con el que colabora recibe 200", async () => {
    // Preparación
    const escenario = await armarEscenario({ contactos });
    await crearColaboracion(escenario);

    // Ejecución
    const respuesta = await pedirContactos(escenario.personaId, authDe(escenario.colectivo));

    // Validación
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual(contactos);
  });

  test("un colectivo sin colaboración con ella recibe 403", async () => {
    // Preparación
    const { personaId } = await armarEscenario({ contactos });
    const otroColectivo = await crearColectivo();

    // Ejecución
    const respuesta = await pedirContactos(personaId, authDe(otroColectivo));

    // Validación
    expect(respuesta.status).toBe(403);
    expect(respuesta.body.code).toBe(ErrorCatalog.COLABORADORA_CONTACTOS_SIN_ACCESO.code);
  });

  test("sin token responde 401 y el admin (rol no permitido) 403", async () => {
    // Preparación
    const { personaId } = await armarEscenario({ contactos });

    // Ejecución
    const sinToken = await pedirContactos(personaId);
    const admin = await pedirContactos(personaId, authAdmin());

    // Validación
    expect(sinToken.status).toBe(401);
    expect(admin.status).toBe(403);
  });

  test("responde 404 si la persona no existe", async () => {
    // Preparación
    const { persona } = await armarEscenario();

    // Ejecución
    const respuesta = await pedirContactos(idInexistente(), authDe(persona));

    // Validación
    expect(respuesta.status).toBe(404);
  });
});

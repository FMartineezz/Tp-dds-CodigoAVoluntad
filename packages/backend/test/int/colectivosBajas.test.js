import request from "supertest";
import { app } from "./utils/app.js";
import { usarBaseDeDatos } from "../utils/db.js";
import { crearColaboradora, crearColectivo, crearHabilidad } from "../utils/escenarios.js";
import { authAdmin, authDe } from "./utils/auth.js";

usarBaseDeDatos();

// Cada colectivo se da de baja a sí mismo (DELETE es de la org dueña o del admin)
const darDeBaja = (colectivo) =>
  request(app).delete(`/colectivos/${colectivo.id}`).set(authDe(colectivo)).expect(204);

const verBajas = () => request(app).get("/admin/colectivos/bajas").set(authAdmin());

describe("GET /admin/colectivos/bajas", () => {
  test("lista solo los colectivos dados de baja, el último primero", async () => {
    // Preparación: uno activo y dos dados de baja
    await crearColectivo("Sigue activo");
    const primero = await crearColectivo("Baja vieja");
    const segundo = await crearColectivo("Baja nueva");
    await darDeBaja(primero);
    await darDeBaja(segundo);

    // Ejecución
    const respuesta = await verBajas();

    // Validación
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.map((c) => c.nombre)).toEqual(["Baja nueva", "Baja vieja"]);
    expect(respuesta.body[0].updatedAt).toBeDefined();
  });

  test("devuelve una lista vacía si no hay bajas", async () => {
    // Preparación
    await crearColectivo();

    // Ejecución
    const respuesta = await verBajas();

    // Validación
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  test("responde 401 sin token y 403 si no es admin", async () => {
    // Preparación
    const habilidad = await crearHabilidad();
    const colaboradora = await crearColaboradora({ habilidades: [habilidad.codigo] });

    // Ejecución
    const sinToken = await request(app).get("/admin/colectivos/bajas");
    const noAdmin = await request(app).get("/admin/colectivos/bajas").set(authDe(colaboradora));

    // Validación
    expect(sinToken.status).toBe(401);
    expect(noAdmin.status).toBe(403);
  });
});

import request from "supertest";
import { app } from "./utils/app.js";

// Los casos con sesión están en test/services y test/validations: acá solo se prueba que
// los endpoints existen y piden token (los tests no tienen un Keycloak que firme tokens).
describe("Preferencias de accesibilidad (HTTP)", () => {
  test("GET /preferencias/accesibilidad sin token responde 401", async () => {
    const respuesta = await request(app).get("/preferencias/accesibilidad");
    expect(respuesta.status).toBe(401);
  });

  test("PUT /preferencias/accesibilidad sin token responde 401 (antes de validar el body)", async () => {
    const respuesta = await request(app)
      .put("/preferencias/accesibilidad")
      .send({ opciones: ["no-existe"] });
    expect(respuesta.status).toBe(401);
  });
});

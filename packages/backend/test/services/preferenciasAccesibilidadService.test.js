import { preferenciasAccesibilidadService } from "../../src/container.js";
import { PreferenciasAccesibilidadModel } from "../../src/schemas/preferenciasAccesibilidadSchema.js";
import { usarBaseDeDatos } from "../utils/db.js";

usarBaseDeDatos();

const CUENTA = "keycloak-id-de-prueba";

describe("PreferenciasAccesibilidadService", () => {
  test("una cuenta que nunca guardó tiene todas las opciones apagadas", async () => {
    // Ejecución
    const preferencias = await preferenciasAccesibilidadService.obtenerPreferencias(CUENTA);

    // Validación
    expect(preferencias).toEqual({ opciones: [] });
    expect(await PreferenciasAccesibilidadModel.countDocuments()).toBe(0);
  });

  test("guarda las opciones sin repetidas y en orden fijo, y las devuelve al pedirlas", async () => {
    // Ejecución
    const guardadas = await preferenciasAccesibilidadService.guardarPreferencias(CUENTA, [
      "animaciones",
      "graficos",
      "animaciones",
    ]);

    // Validación
    expect(guardadas).toEqual({ opciones: ["graficos", "animaciones"] });
    expect(await preferenciasAccesibilidadService.obtenerPreferencias(CUENTA)).toEqual({
      opciones: ["graficos", "animaciones"],
    });
  });

  test("guardar de nuevo reemplaza lo anterior (una sola fila por cuenta)", async () => {
    // Preparación
    await preferenciasAccesibilidadService.guardarPreferencias(CUENTA, ["bordes", "iconos"]);

    // Ejecución
    const guardadas = await preferenciasAccesibilidadService.guardarPreferencias(CUENTA, []);

    // Validación
    expect(guardadas).toEqual({ opciones: [] });
    expect(await PreferenciasAccesibilidadModel.countDocuments({ keycloakId: CUENTA })).toBe(1);
  });

  test("las preferencias de una cuenta no se mezclan con las de otra", async () => {
    // Preparación
    await preferenciasAccesibilidadService.guardarPreferencias(CUENTA, ["animaciones"]);

    // Ejecución
    const deOtra = await preferenciasAccesibilidadService.obtenerPreferencias("otra-cuenta");

    // Validación
    expect(deOtra).toEqual({ opciones: [] });
  });
});

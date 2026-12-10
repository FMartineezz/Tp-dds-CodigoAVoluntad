import validarPreferenciasAccesibilidad from "../../src/middlewares/validations/preferenciasAccesibilidadValidation.js";
import ErrorCatalog from "../../src/errors/errorCatalog.js";

/** Corre la validación sobre un body y devuelve el error que tiró (o null) y el body que quedó. */
function validar(body) {
  const req = { body };
  let error = null;
  try {
    validarPreferenciasAccesibilidad(req, {}, () => {});
  } catch (e) {
    error = e;
  }
  return { error, body: req.body };
}

describe("Validaciones de entrada - Preferencias de accesibilidad", () => {
  test("acepta una lista de opciones conocidas y descarta campos de más", () => {
    const { error, body } = validar({ opciones: ["graficos", "bordes"], keycloakId: "otra" });
    expect(error).toBeNull();
    expect(body).toEqual({ opciones: ["graficos", "bordes"] });
  });

  test("acepta la lista vacía (apaga todo)", () => {
    expect(validar({ opciones: [] }).error).toBeNull();
  });

  test("rechaza si falta la lista o no es una lista", () => {
    for (const body of [{}, { opciones: "graficos" }, undefined]) {
      expect(validar(body).error).toMatchObject({
        code: ErrorCatalog.PREFERENCIAS_OPCIONES_REQUERIDAS.code,
        statusCode: 400,
      });
    }
  });

  test("rechaza una opción que no existe y dice cuál", () => {
    const { error } = validar({ opciones: ["graficos", "modo-oscuro"] });
    expect(error).toMatchObject({ code: ErrorCatalog.PREFERENCIAS_OPCION_INVALIDA.code, statusCode: 400 });
    expect(error.message).toMatch(/modo-oscuro/);
  });
});

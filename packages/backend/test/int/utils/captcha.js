import { jest } from "@jest/globals";

const URL_HCAPTCHA = "https://api.hcaptcha.com/siteverify";

// Lo que manda el front en body.captcha (con el servicio simulado cualquier texto sirve)
export const CAPTCHA_DE_PRUEBA = "captcha-de-prueba";

/**
 * Simula la respuesta de hCaptcha (servicio externo) para que los tests no salgan a internet.
 * Cualquier otro fetch sigue yendo al fetch real.
 * @param {{ exito?: boolean }} [opciones] Si el captcha se da por válido.
 */
export function simularHcaptcha({ exito = true } = {}) {
  const fetchReal = globalThis.fetch;
  return jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (url, opciones) =>
      String(url) === URL_HCAPTCHA
        ? new Response(JSON.stringify({ success: exito }))
        : fetchReal(url, opciones),
    );
}

/** Registra los hooks de Jest para usar el hCaptcha simulado en todo el archivo de test. */
export function usarHcaptchaSimulado() {
  beforeEach(() => simularHcaptcha());
  afterEach(() => jest.restoreAllMocks());
}

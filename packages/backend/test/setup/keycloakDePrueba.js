import http from "node:http";
import { generateKeyPairSync } from "node:crypto";

export const KID_DE_PRUEBA = "clave-de-test";

/**
 * Hace de Keycloak para los tests: genera un par de claves RSA y sirve la pública como JWKS
 * en un puerto local. Deja en el entorno la URL del JWKS, el issuer y la clave privada
 * (para firmar tokens en test/int/utils/auth.js), así el middleware real valida la firma.
 * @returns {Promise<http.Server>} El servidor, para cerrarlo en el teardown.
 */
export async function levantarKeycloakDePrueba() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwks = {
    keys: [
      { ...publicKey.export({ format: "jwk" }), kid: KID_DE_PRUEBA, use: "sig", alg: "RS256" },
    ],
  };

  const servidor = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(jwks));
  });
  await new Promise((resolver) => servidor.listen(0, "127.0.0.1", resolver));
  // Que el servidor no frene el cierre de Jest si algo falla antes del teardown
  servidor.unref();

  const url = `http://127.0.0.1:${servidor.address().port}`;
  process.env.KEYCLOAK_JWKS_URI = `${url}/certs`;
  process.env.KEYCLOAK_ISSUER = `${url}/realms/test`;
  process.env.KEYCLOAK_TEST_PRIVATE_KEY = privateKey.export({ format: "pem", type: "pkcs8" });

  return servidor;
}

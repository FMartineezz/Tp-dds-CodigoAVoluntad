import { MongoMemoryServer } from "mongodb-memory-server";
import { levantarKeycloakDePrueba } from "./keycloakDePrueba.js";

// Levanta un mongod real (binario oficial de MongoDB) una sola vez para toda la suite.
// Cada archivo de test usa su propia base dentro de este servidor, así pueden correr en paralelo.
// También levanta un JWKS local que hace de Keycloak (ver keycloakDePrueba.js).
// Las variables de entorno que se setean acá las heredan los workers de Jest.
export default async function globalSetup() {
  const mongod = await MongoMemoryServer.create();
  globalThis.__MONGOD__ = mongod;
  process.env.MONGO_TEST_URI = mongod.getUri();

  globalThis.__KEYCLOAK__ = await levantarKeycloakDePrueba();
}

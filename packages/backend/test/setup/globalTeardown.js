export default async function globalTeardown() {
  await globalThis.__MONGOD__?.stop();
  await new Promise((resolver) =>
    globalThis.__KEYCLOAK__ ? globalThis.__KEYCLOAK__.close(resolver) : resolver(),
  );
}

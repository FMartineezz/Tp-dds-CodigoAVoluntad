// Crea (o repara) las tres cuentas de prueba en el Keycloak LOCAL y las vincula con la demo del seed.
// De paso le pone al realm el tema de login con la marca.
//
//   KEYCLOAK_ADMIN_PASSWORD=... npm run seed:cuentas
//
// Después de `npm run seed` hay que correrlo de nuevo: el seed borra los colectivos y
// colaboradoras, y con ellos el keycloackId que los une a su cuenta.
//
// Cuentas (contraseña de todas: la de CONTRASENIA, abajo). Solo para desarrollo local:
//   admin.prueba        → administración (rol «admin» del realm)
//   colectivo.prueba    → el colectivo «Comedor Los Pibes»
//   colaboradora.prueba → la colaboradora «FullstackFer»

import "dotenv/config";
import mongoose from "mongoose";
import { MongoDBClient } from "../config/database.js";

const KEYCLOAK = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = "CodigoAVoluntad";
const CONTRASENIA = "prueba1234";

const CUENTAS = [
  { usuario: "admin.prueba", nombre: "Admin", admin: true },
  { usuario: "colectivo.prueba", nombre: "Comedor Los Pibes", coleccion: "colectivos", filtro: { nombre: "Comedor Los Pibes" } },
  { usuario: "colaboradora.prueba", nombre: "Fer", coleccion: "personasColaboradoras", filtro: { nombreFantasia: "FullstackFer" } },
];

/** Pide un token de administración al realm master (el usuario admin del contenedor). */
async function tokenDeAdmin() {
  const respuesta = await fetch(`${KEYCLOAK}/realms/master/protocol/openid-connect/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "password",
      client_id: "admin-cli",
      username: process.env.KEYCLOAK_ADMIN_USER || "admin",
      password: process.env.KEYCLOAK_ADMIN_PASSWORD,
    }),
  });
  if (!respuesta.ok) throw new Error(`Keycloak no dio el token de admin (${respuesta.status})`);
  return (await respuesta.json()).access_token;
}

/** fetch a la API de administración del realm, cortando si responde con error. */
async function admin(token, ruta, opciones = {}) {
  const respuesta = await fetch(`${KEYCLOAK}/admin/realms/${REALM}${ruta}`, {
    ...opciones,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });
  if (!respuesta.ok && respuesta.status !== 409) {
    throw new Error(`${opciones.method || "GET"} ${ruta}: ${respuesta.status} ${await respuesta.text()}`);
  }
  return respuesta.status === 204 || respuesta.status === 201 ? null : respuesta.json();
}

/** Devuelve el id de Keycloak del usuario; si no existe lo crea. Siempre le deja la contraseña de prueba. */
async function asegurarUsuario(token, { usuario, nombre }) {
  const datos = {
    username: usuario,
    email: `${usuario}@example.test`,
    firstName: nombre,
    lastName: "Prueba",
    enabled: true,
    emailVerified: true,
    requiredActions: [],
  };
  let [existente] = await admin(token, `/users?exact=true&username=${usuario}`);
  if (!existente) {
    await admin(token, "/users", { method: "POST", body: JSON.stringify(datos) });
    [existente] = await admin(token, `/users?exact=true&username=${usuario}`);
  } else {
    await admin(token, `/users/${existente.id}`, { method: "PUT", body: JSON.stringify(datos) });
  }
  await admin(token, `/users/${existente.id}/reset-password`, {
    method: "PUT",
    body: JSON.stringify({ type: "password", value: CONTRASENIA, temporary: false }),
  });
  return existente.id;
}

/** El back y el front reconocen al admin por el rol «admin» del realm: lo crea si falta y se lo asigna. */
async function hacerAdmin(token, idUsuario) {
  await admin(token, "/roles", { method: "POST", body: JSON.stringify({ name: "admin" }) }); // 409 si ya está
  const rol = await admin(token, "/roles/admin");
  await admin(token, `/users/${idUsuario}/role-mappings/realm`, { method: "POST", body: JSON.stringify([rol]) });
}

/**
 * Pone el login con la marca (tema «cav», en deploy/keycloak/themes) y en castellano.
 * El JSON del realm ya lo trae, pero Keycloak solo lo importa al crear el realm: esto arregla los que ya existían.
 */
async function usarTemaDeLaMarca(token) {
  await admin(token, "", {
    method: "PUT",
    body: JSON.stringify({ loginTheme: "cav", internationalizationEnabled: true, supportedLocales: ["es"], defaultLocale: "es" }),
  });
}

/** Une la cuenta con su documento de la demo (y se la saca a cualquier otro que la tuviera). */
async function vincular(idUsuario, { coleccion, filtro, usuario }) {
  const db = mongoose.connection.db;
  for (const otra of ["colectivos", "personasColaboradoras"]) {
    await db.collection(otra).updateMany({ keycloackId: idUsuario }, { $unset: { keycloackId: "" } });
  }
  const { matchedCount } = await db.collection(coleccion).updateOne(filtro, { $set: { keycloackId: idUsuario } });
  if (!matchedCount) throw new Error(`No encontré ${JSON.stringify(filtro)} para ${usuario}: ¿corriste npm run seed?`);
}

async function main() {
  if (!process.env.KEYCLOAK_ADMIN_PASSWORD) {
    console.error("Falta KEYCLOAK_ADMIN_PASSWORD (la contraseña del admin del contenedor de Keycloak).");
    process.exit(1);
  }
  await MongoDBClient.connect();
  try {
    const token = await tokenDeAdmin();
    await usarTemaDeLaMarca(token);
    console.log("✓ login con el tema cav");
    for (const cuenta of CUENTAS) {
      const id = await asegurarUsuario(token, cuenta);
      if (cuenta.admin) await hacerAdmin(token, id);
      else await vincular(id, cuenta);
      console.log(`✓ ${cuenta.usuario}`);
    }
    console.log(`Listo. Contraseña de las tres: ${CONTRASENIA}`);
  } catch (error) {
    console.error("Error creando las cuentas de prueba:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();

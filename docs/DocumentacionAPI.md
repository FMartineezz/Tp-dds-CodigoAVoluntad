# API — Código a Voluntad

Documentación de los endpoints implementados en `packages/backend`. La misma información está en Swagger: con el backend levantado, entrá a `/api-docs`.

## Info general

- **Base URL:** `http://localhost:{SERVER_PORT}` (`8000` con el `.env.example`; `3000` si no se define `SERVER_PORT`)
- **Persistencia:** MongoDB. Todos los ids son ObjectId (strings de 24 caracteres hex).
- **Formato:** todos los bodies de request/response son `application/json`
- **Formato de error estándar:**

  ```json
  {
    "code": "ERR-XXX-000",
    "message": "Descripción del error"
  }
  ```

  Los códigos salen de `errorCatalog.js`. Si ocurre un error no controlado, se devuelve `500` con `code: "ERR-CSR-500"`.

- **Ids inválidos:** si un id de la ruta no tiene formato de ObjectId (por ejemplo `/proyectos/abc`), se responde `404` con el código de "no encontrado" de ese recurso (por ejemplo `ERR-NOT-108` para proyectos), porque ese recurso no puede existir.

- **Altas:** las respuestas `201` incluyen el header `Location` con la URL del recurso creado (salvo los mensajes).
- **Lecturas:** los `GET` devuelven los documentos tal como están en la base: con `_id`, `createdAt`, `updatedAt` y `__v`, y las referencias a otras entidades como ids.
- **Paginación:** `GET /proyectos`, `GET /colectivos`, `GET /colaboradoras`, `GET /colectivos/:colectivoId/proyectos` y las dos [búsquedas](#búsquedas) están paginados. Aceptan los parámetros de query `pagina` (desde 1, por defecto 1) y `limite` (entre 1 y 100, por defecto 20), y ordenan del más nuevo al más viejo. Responden:

  ```json
  {
    "resultados": [],
    "pagina": 2,
    "limite": 20,
    "total": 66,
    "totalPaginas": 4
  }
  ```

  Una página posterior a la última devuelve `resultados` vacío (con `200`). Un `pagina` que no sea un entero mayor o igual a 1 responde `400` con `ERR-VAL-002`; un `limite` fuera de rango, `400` con `ERR-VAL-003`. Ejemplo: `GET /proyectos?pagina=2&limite=6`.

- **Filtros:** los filtros son opcionales, se combinan entre sí y con la paginación (el `total` cuenta solo lo que pasa los filtros). Un filtro vacío (`?estado=`) se ignora.
  - `GET /proyectos`: `busqueda` (texto en título o descripción, sin importar mayúsculas, hasta 100 caracteres), `estado` (`abierto`: busca gente; `en_curso`: no terminó pero cerró la búsqueda o venció la fecha límite; `finalizado`), `modalidad` (`gratuita`, `incentivo_economico` o `contratacion_eventual`: algún perfil la ofrece) y `habilidad` (código de habilidad: algún perfil la pide, requerida u opcional). Ejemplo: `GET /proyectos?estado=abierto&modalidad=gratuita&habilidad=desarrollo_web_react`.
  - `GET /colaboradoras`: `busqueda` (en nombre, apellido o nombre de fantasía), `habilidad` (código) y `aceptaMensajes` (`true` o `false`).
  - Errores `400`: `ERR-VAL-004` búsqueda demasiado larga, `ERR-VAL-005` estado inválido, `ERR-VAL-006` modalidad inválida, `ERR-VAL-007` habilidad repetida (`?habilidad=a&habilidad=b`), `ERR-VAL-008` aceptaMensajes que no es `true`/`false`, y `ERR-VAL-207` si no existe una habilidad con ese código.

### Índice

| Recurso                           | Endpoints                                                                                                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Health Check](#health-check)     | `GET /healthCheck`                                                                                                                                                                          |
| [Habilidades](#habilidades)       | `GET /habilidades`, `GET /habilidades/:id`, `POST /habilidades`                                                                                                                             |
| [Colectivos](#colectivos)         | `GET /colectivos`, `GET /colectivos/:id`, `POST /colectivos`, `PATCH /colectivos/:id`, `GET /admin/colectivos/bajas`, `PUT/GET/DELETE /colectivos/:id/foto`                                                                                                     |
| [Colaboradoras](#colaboradoras)   | `GET /colaboradoras`, `GET /colaboradoras/:id`, `GET /colaboradoras/:id/contactos`, `POST /colaboradoras`, `PATCH /colaboradoras/:id`, `PUT/GET/DELETE /colaboradoras/:id/foto`                                                     |
| [Proyectos](#proyectos)           | `GET /proyectos`, `GET /proyectos/:id`, `GET /colectivos/:colectivoId/proyectos`, `POST /proyectos`, `PATCH /proyectos/:id`                                                                 |
| [Perfiles](#perfiles)             | `GET`, `POST /proyectos/:idProyecto/perfiles`; `GET`, `PATCH`, `DELETE /proyectos/:idProyecto/perfiles/:idPerfil`                                                                           |
| [Logros](#logros)                 | `GET`, `POST /proyectos/:proyectoId/logros`; `GET`, `PATCH`, `DELETE /proyectos/:proyectoId/logros/:logroId`                                                                                |
| [Colaboraciones](#colaboraciones) | `GET /colaboraciones`, `GET /colaboraciones/:id`, `DELETE /colaboraciones/:id`, `GET /colaboradoras/:personaColaboradoraId/colaboraciones`, `GET /proyectos/:proyectoId/colaboraciones`     |
| [Postulaciones](#postulaciones)   | `POST /proyectos/:proyectoId/perfiles/:perfilId/postulaciones`, `PATCH /postulaciones/:postulacionId`, `GET /colaboradoras/:id/postulaciones`, `GET /colectivos/:colectivoId/postulaciones` |
| [Búsquedas](#búsquedas)           | `GET /proyectos/:idProyecto/perfiles/:idPerfil/colaboradoras-acordes`, `GET /colaboradoras/:id/proyectos-acordes`                                                                           |
| [Mensajes](#mensajes)             | `POST /colectivos/:colectivoId/mensajes`, `GET /colaboradoras/:personaColaboradoraId/mensajes`                                                                                              |
| [Notificaciones](#notificaciones) | `GET /colaboradoras/:colaboradoraId/notificaciones`, `GET /colectivos/:colectivoId/notificaciones`                                                                                          |
| [Denuncias](#denuncias)           | `POST /colaboraciones/:id/denuncia`, `GET /admin/denuncias`, `GET /admin/denuncias/:id`, `PATCH /admin/denuncias/:id/estado`                                                                |
| [Valoraciones](#valoraciones)     | `POST /valoraciones`, `GET /personaColaboradora/:personaColaboradoraId/valoraciones`, `GET /colectivo/:colectivoId/valoraciones`                                                            |
| [Reportes](#reportes)             | `POST /reportes`, `GET /admin/reportes`, `GET /admin/reportes/:id`, `PATCH /admin/reportes/:id/estado`                                                                                     |
| [Estadísticas](#estadísticas)     | `GET /estadisticas`                                                                                                                                                                         |

---

## Health Check

### GET `/healthCheck`

**Respuesta 200:**

```json
{ "status": "ok", "uptime": 24.72, "timestamp": "2026-10-14T19:22:31.337Z" }
```

---

## Habilidades

| Método | Path               | Descripción                  |
| ------ | ------------------ | ---------------------------- |
| GET    | `/habilidades`     | Lista todas las habilidades  |
| GET    | `/habilidades/:id` | Obtiene una habilidad por id |
| POST   | `/habilidades`     | Crea una habilidad           |

### GET `/habilidades`

**Respuesta 200:**

```json
[
  {
    "_id": "6acfd66164d02459ba8dc69c",
    "titulo": "Desarrollo Web React",
    "codigo": "desarrollo_web_react",
    "descripcion": "Desarrollo de interfaces con React.",
    "createdAt": "2026-10-14T19:22:09.692Z",
    "updatedAt": "2026-10-14T19:22:09.692Z",
    "__v": 0
  }
]
```

### GET `/habilidades/:id`

**Respuesta 200:** objeto habilidad (igual forma que arriba)

**Errores:**

| Status | code          | Cuándo                             |
| ------ | ------------- | ---------------------------------- |
| 404    | `ERR-NOT-204` | No existe una habilidad con ese id |

### POST `/habilidades`

**Body:**

| Campo         | Tipo   | Requerido | Notas                                                            |
| ------------- | ------ | --------- | ---------------------------------------------------------------- |
| `titulo`      | string | sí        | debe ser único. Se normaliza a `codigo` en snake_case (ver nota) |
| `descripcion` | string | sí        |                                                                  |

> **Nota sobre `codigo`:** se genera con `lodash.snakeCase`, que separa los números. Por ejemplo, `"Testing E2E"` queda `testing_e_2_e`. Las demás entidades referencian habilidades por este código.

**Respuesta 201:**

```json
{
  "id": "6acfd66164d02459ba8dc69c",
  "titulo": "Desarrollo Web React",
  "codigo": "desarrollo_web_react",
  "descripcion": "Desarrollo de interfaces con React."
}
```

**Errores:**

| Status | code          | Cuándo                                         |
| ------ | ------------- | ---------------------------------------------- |
| 400    | `ERR-VAL-201` | Falta `titulo`                                 |
| 400    | `ERR-VAL-202` | Falta `descripcion`                            |
| 400    | `ERR-VAL-001` | `titulo` o `descripcion` no son de tipo string |
| 409    | `ERR-CSR-206` | Ya existe una habilidad con ese `titulo`       |

---

## Colectivos

| Método | Path              | Descripción                         |
| ------ | ----------------- | ----------------------------------- |
| GET    | `/colectivos`     | Lista todos los colectivos          |
| GET    | `/colectivos/:id` | Obtiene un colectivo por id         |
| POST   | `/colectivos`     | Crea un colectivo                   |
| PATCH  | `/colectivos/:id` | Actualiza parcialmente un colectivo |

### GET `/colectivos`

**Respuesta 200:** paginada (ver [Paginación](#info-general)). Parámetros opcionales: `?pagina=1&limite=20`.

```json
{
  "resultados": [
    {
      "_id": "6acfd66164d02459ba8dc69f",
      "nombre": "Fundación Ejemplo",
      "descripcion": "Texto breve que describe a Fundación Ejemplo",
      "ubicacion": "caba",
      "tipoDeColectivo": "fundacion",
      "proyectos": ["6acfd66264d02459ba8dc6a2"],
      "createdAt": "2026-10-14T19:22:09.939Z",
      "updatedAt": "2026-10-14T19:22:10.081Z",
      "__v": 0
    }
  ],
  "pagina": 1,
  "limite": 20,
  "total": 1,
  "totalPaginas": 1
}
```

`proyectos` contiene los ids de los proyectos del colectivo.

### GET `/colectivos/:id`

**Respuesta 200:** objeto colectivo (igual forma que arriba)

**Errores:**

| Status | code          | Cuándo                            |
| ------ | ------------- | --------------------------------- |
| 404    | `ERR-NOT-305` | No existe un colectivo con ese id |

### POST `/colectivos`

**Body:**

| Campo             | Tipo          | Requerido | Notas                                                                                                     |
| ----------------- | ------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `nombre`          | string        | sí        | debe ser único                                                                                            |
| `descripcion`     | string        | sí        |                                                                                                           |
| `ubicacion`       | string (enum) | sí        | en minúsculas y sin tildes: `argentina`, `caba` o una provincia (ej. `buenos aires`, `cordoba`). Ver nota |
| `tipoDeColectivo` | string (enum) | sí        | uno de: `fundacion`, `ong`, `asociacion barrial`, `asamblea`                                              |
| `redesSociales`   | object[]      | no        | enlaces a redes sociales: `{ "tipo": "instagram", "url": "https://..." }` (enum TipoRedSocial)            |

> **Nota sobre `ubicacion`:** el enunciado la define como opcional, pero hoy la base de datos la exige. Si falta o no es un valor válido, la respuesta es `500`.

**Respuesta 201:** objeto colectivo creado, con `id` en lugar de `_id` y sin timestamps.

**Errores:**

| Status | code          | Cuándo                                             |
| ------ | ------------- | -------------------------------------------------- |
| 400    | `ERR-VAL-301` | Falta `nombre`                                     |
| 400    | `ERR-VAL-302` | Falta `descripcion`                                |
| 400    | `ERR-VAL-304` | Falta `tipoDeColectivo`                            |
| 400    | `ERR-VAL-307` | `tipoDeColectivo` no es uno de los valores válidos |
| 400    | `ERR-VAL-001` | `nombre` o `descripcion` no son de tipo string     |
| 409    | `ERR-CSR-308` | Ya existe un colectivo con ese `nombre`            |

### PATCH `/colectivos/:id`

Actualización parcial de un colectivo. Si `redesSociales` se omite, se conservan las existentes. Si se envía un array, se reemplaza la lista completa (un array vacío `[]` las elimina todas).

**Body:** campos a modificar (al menos uno requerido).

**Errores:**

| Status | code           | Cuándo                                                  |
| ------ | -------------- | ------------------------------------------------------- |
| 400    | `ERR-VAL-001`  | Body vacío o tipos de datos inválidos                   |
| 400    | `ERR-VAL-1101` | `redesSociales` no es un array                          |
| 400    | `ERR-VAL-1102` | Falta `tipo` de red social                              |
| 400    | `ERR-VAL-1103` | `tipo` no pertenece al enum `TipoRedSocial`             |
| 400    | `ERR-VAL-1104` | `url` de red social vacía                               |
| 400    | `ERR-VAL-1105` | `url` inválida o no utiliza protocolo HTTP/HTTPS        |
| 400    | `ERR-VAL-1106` | Tipos de redes sociales duplicados dentro del colectivo |
| 404    | `ERR-NOT-305`  | No existe un colectivo con ese id                       |

---

### GET `/admin/colectivos/bajas`

Lista los colectivos dados de baja (`DELETE /colectivos/:id`), del último al primero. Lo usa el equipo administrativo. `updatedAt` indica cuándo fue la baja: después de la baja el colectivo ya no se modifica.

> Igual que el resto de `/admin/*`, todavía no está protegido (falta autenticación).

**Respuesta 200:** un array (vacío si no hay bajas).

```json
[
  {
    "_id": "6acfd66064d02459ba8dc695",
    "nombre": "Fundación Ejemplo",
    "descripcion": "Organización sin fines de lucro",
    "ubicacion": "caba",
    "tipoDeColectivo": "ong",
    "proyectos": [],
    "redesSociales": [],
    "updatedAt": "2026-11-25T15:10:00.000Z"
  }
]
```

### Foto de perfil: PUT / GET / DELETE `/colectivos/:id/foto` y `/colaboradoras/:id/foto`

Colectivos y colaboradoras pueden subir una foto de perfil, que se guarda en MongoDB. Los cuatro casos funcionan igual para los dos recursos.

- **`PUT …/:id/foto`**: sube o reemplaza la foto. El cuerpo son **los bytes de la imagen**, no JSON, con `Content-Type: image/jpeg`, `image/png` o `image/webp`. Pesa hasta 300 KB (el front la achica a 256×256 antes de mandarla). Responde `200` con `{ "fotoSubida": "2026-11-25T15:10:00.000Z" }`.
- **`GET …/:id/foto`**: devuelve la imagen con su `Content-Type` y `Cache-Control: public, max-age=86400`.
- **`DELETE …/:id/foto`**: borra la foto. Responde `204`.
- **`GET /colectivos/:id`, `GET /colaboradoras/:id` y los listados** traen `fotoSubida` (fecha de la última foto, o `null`), nunca los bytes. El front arma la URL `…/:id/foto?v=<fotoSubida>`: cuando cambia la foto, cambia la URL y no se ve la vieja guardada en caché.
- La baja de la cuenta (`DELETE /colectivos/:id` o `DELETE /colaboradoras/:id`) también borra la foto.

> Igual que el resto de los `PATCH`, todavía no se controla quién cambia la foto (falta autenticación).

```bash
curl -X PUT http://localhost:8000/colectivos/6acfd66064d02459ba8dc695/foto \
  -H "Content-Type: image/jpeg" --data-binary @logo.jpg
```

**Errores:**

| Status | code                                         | Cuándo                                                        |
| ------ | -------------------------------------------- | ------------------------------------------------------------- |
| 400    | `ERR-VAL-1601`                               | El `Content-Type` no es JPG, PNG o WebP, o la foto viene vacía |
| 413    | `ERR-VAL-1602`                               | La foto pesa más de 300 KB                                    |
| 404    | `ERR-NOT-1603`                               | `GET`: la cuenta nunca subió una foto                         |
| 404    | El de colectivo o colaboradora no encontrada | La cuenta no existe o está dada de baja                       |

## Colaboradoras

| Método | Path                           | Descripción                              |
| ------ | ------------------------------ | ---------------------------------------- |
| GET    | `/colaboradoras`               | Lista todas las personas colaboradoras   |
| GET    | `/colaboradoras/:id`           | Obtiene una persona colaboradora por id  |
| GET    | `/colaboradoras/:id/contactos` | Sus contactos privados (solo con acceso) |
| POST   | `/colaboradoras`               | Registra una persona colaboradora        |
| PATCH  | `/colaboradoras/:id`           | Actualiza parcialmente una colaboradora  |

Los medios de contacto (`contactos`) quedan registrados internamente y **nunca** aparecen en los `GET` del perfil. Solo se consultan con [`GET /colaboradoras/:id/contactos`](#get-colaboradorasidcontactos).

### GET `/colaboradoras`

**Respuesta 200:** paginada (ver [Paginación](#info-general)). Parámetros opcionales: `?pagina=1&limite=20`.

```json
{
  "resultados": [
    {
      "_id": "6acfd66264d02459ba8dc6a0",
      "nombreFantasia": "devSolidario",
      "git": "[https://github.com/devSolidario](https://github.com/devSolidario)",
      "nombre": "Ana",
      "apellido": "Pérez",
      "habilidades": ["6acfd66164d02459ba8dc69c"],
      "pronombres": "ella",
      "presentacion": "Desarrolladora front interesada en proyectos comunitarios.",
      "bloquearMensajeInterno": false,
      "foto": "https://imagenes.test/ana.jpg",
      "sitioWeb": "https://ana.dev",
      "createdAt": "2026-10-14T19:22:10.011Z",
      "updatedAt": "2026-10-14T19:22:10.011Z",
      "__v": 0
    }
  ],
  "pagina": 1,
  "limite": 20,
  "total": 1,
  "totalPaginas": 1
}
```

`habilidades` contiene los ids de sus habilidades.

### GET `/colaboradoras/:id`

**Respuesta 200:** objeto persona colaboradora (igual forma que arriba)

**Errores:**

| Status | code                          | Cuándo                                        |
| ------ | ----------------------------- | --------------------------------------------- |
| 400    | `ERR-VAL-002` / `ERR-VAL-003` | Parámetros de paginación inválidos            |
| 404    | `ERR-NOT-405`                 | No existe una persona colaboradora con ese id |

### GET `/colaboradoras/:id/contactos`

Devuelve los medios de contacto privados de la persona. Según el enunciado, solo pueden verlos:

- **la dueña del perfil:** `?colaboradoraId=<su id>` (igual al `:id`);
- **un colectivo con el que colabora:** `?colectivoId=<id>`, si la persona tiene una colaboración **activa** en algún proyecto de ese colectivo.

Para cualquier otra persona el pedido falla con 403.

> **PENDIENTE (login):** quién pide viaja por query porque todavía no hay sesión. Cuando se integre el login, sale del token y estos parámetros se sacan.

**Respuesta 200:** lista de contactos (vacía si no cargó ninguno).

```json
[
  { "tipo": "email", "valor": "ana@mail.com" },
  { "tipo": "whatsapp", "valor": "1127891234" }
]
```

**Errores:**

| Status | code          | Cuándo                                                        |
| ------ | ------------- | ------------------------------------------------------------- |
| 403    | `ERR-PER-411` | Quien pide no es la dueña ni un colectivo con el que colabora |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id                 |

### POST `/colaboradoras`

**Body:**

| Campo                    | Tipo     | Requerido | Notas                                                                                       |
| ------------------------ | -------- | --------- | ------------------------------------------------------------------------------------------- |
| `nombreFantasia`         | string   | sí        |                                                                                             |
| `git`                    | string   | sí        | cuenta de GitHub o GitLab                                                                   |
| `nombre`                 | string   | no        |                                                                                             |
| `apellido`               | string   | no        |                                                                                             |
| `habilidades`            | string[] | sí        | array de **códigos** de habilidad ya existentes (no títulos ni ids)                         |
| `pronombres`             | string   | no        |                                                                                             |
| `presentacion`           | string   | sí        |                                                                                             |
| `contactos`              | object[] | no        | cero o más medios de contacto: `{ "tipo": "email", "valor": "ana@mail.com" }`               |
| `bloquearMensajeInterno` | boolean  | no        | `true` si no quiere recibir mensajes internos de los colectivos. Default `false`            |
| `redesSociales`          | object[] | no        | enlaces a redes sociales: `{ "tipo": "github", "url": "https://..." }` (enum TipoRedSocial) |
| `foto`                   | string   | no        | URL (http/https) de la foto de perfil. El backend guarda el enlace, no sube archivos        |
| `sitioWeb`               | string   | no        | URL (http/https) de su sitio personal o portfolio                                           |

**Medios de contacto:** `tipo` es uno de `email`, `whatsapp` o `sms` (en mayúsculas o minúsculas). Para `email`, `valor` debe ser un email válido; para `whatsapp` y `sms`, 10 dígitos juntos sin espacios ni símbolos (ej. `1127891234`).

**Respuesta 201:** la persona creada, con `id` en lugar de `_id`, las habilidades completas y sus `contactos`.

**Errores:**

| Status | code          | Cuándo                                           |
| ------ | ------------- | ------------------------------------------------ |
| 400    | `ERR-VAL-401` | Falta `nombreFantasia`                           |
| 400    | `ERR-VAL-402` | Falta `git`                                      |
| 400    | `ERR-VAL-403` | Falta `habilidades`                              |
| 400    | `ERR-VAL-404` | Falta `presentacion`                             |
| 400    | `ERR-VAL-406` | `habilidades` no es un array de strings          |
| 400    | `ERR-VAL-407` | `bloquearMensajeInterno` no es booleano          |
| 400    | `ERR-VAL-701` | `contactos` no es una lista                      |
| 400    | `ERR-VAL-702` | Un contacto no tiene `tipo`                      |
| 400    | `ERR-VAL-703` | El `tipo` no es `email`, `whatsapp` ni `sms`     |
| 400    | `ERR-VAL-704` | Un contacto no tiene `valor`                     |
| 400    | `ERR-VAL-705` | `valor` no es un texto                           |
| 400    | `ERR-VAL-706` | El email no tiene formato válido                 |
| 400    | `ERR-VAL-707` | El teléfono no tiene 10 dígitos                  |
| 400    | `ERR-VAL-207` | Alguno de los códigos en `habilidades` no existe |
| 400    | `ERR-VAL-409` | `foto` no es una URL http/https                  |
| 400    | `ERR-VAL-410` | `sitioWeb` no es una URL http/https              |
| 400    | `ERR-VAL-001` | Algún campo de texto no es de tipo string        |

### PATCH `/colaboradoras/:id`

Actualización parcial de una colaboradora. Si `redesSociales` se omite, se conservan las existentes. Si se envía un array, se reemplaza la lista completa (un array vacío `[]` las elimina todas). Lo mismo con `contactos`. Para borrar `foto` o `sitioWeb`, mandarlos en `null`.

**Body:** campos a modificar (al menos uno requerido).

**Errores:**

| Status | code           | Cuándo                                               |
| ------ | -------------- | ---------------------------------------------------- |
| 400    | `ERR-VAL-001`  | Body vacío o tipos de datos inválidos                |
| 400    | `ERR-VAL-1101` | `redesSociales` no es un array                       |
| 400    | `ERR-VAL-1102` | Falta `tipo` de red social                           |
| 400    | `ERR-VAL-1103` | `tipo` no pertenece al enum `TipoRedSocial`          |
| 400    | `ERR-VAL-1104` | `url` de red social vacía                            |
| 400    | `ERR-VAL-1105` | `url` inválida o no utiliza protocolo HTTP/HTTPS     |
| 400    | `ERR-VAL-1106` | Tipos de redes sociales duplicados dentro del perfil |
| 400    | `ERR-VAL-409`  | `foto` no es una URL http/https                      |
| 400    | `ERR-VAL-410`  | `sitioWeb` no es una URL http/https                  |
| 404    | `ERR-NOT-405`  | No existe una persona colaboradora con ese id        |

---

## Proyectos

| Método | Path                                 | Descripción                          |
| ------ | ------------------------------------ | ------------------------------------ |
| GET    | `/proyectos`                         | Lista todos los proyectos            |
| GET    | `/proyectos/:id`                     | Obtiene un proyecto por id           |
| GET    | `/colectivos/:colectivoId/proyectos` | Lista los proyectos de un colectivo  |
| POST   | `/proyectos`                         | Crea un proyecto con sus perfiles    |
| PATCH  | `/proyectos/:id`                     | Finaliza un proyecto (cierre manual) |

### GET `/proyectos`

**Respuesta 200:** paginada (ver [Paginación](#info-general)). Parámetros opcionales: `?pagina=1&limite=20`.

```json
{
  "resultados": [
    {
      "_id": "6acfd66264d02459ba8dc6a2",
      "titulo": "Sitio web institucional",
      "descripcion": "Sitio de la fundación",
      "perfiles": [
        {
          "_id": "6acfd66264d02459ba8dc6a3",
          "descripcion": "Desarrollo front",
          "habilidadesRequeridas": ["6acfd66164d02459ba8dc69c"],
          "habilidadesOpcionales": ["6acfd66164d02459ba8dc69d"],
          "horas": 5,
          "tipoDeCompromiso": "mensual",
          "modalidadDeColaboracion": "gratuita",
          "createdAt": "2026-10-14T19:22:10.073Z",
          "updatedAt": "2026-10-14T19:22:10.073Z"
        }
      ],
      "colectivo": "6acfd66164d02459ba8dc69f",
      "urlSistema": "[https://fundacion.org](https://fundacion.org)",
      "logros": [
        {
          "_id": "6acfd66a64d02459ba8dc6a9",
          "descripcion": "MVP publicado",
          "porcentaje": 60,
          "urlCodigoFuente": "[https://github.com/fundacion/web](https://github.com/fundacion/web)",
          "createdAt": "2026-10-14T19:22:18.292Z",
          "updatedAt": "2026-10-14T19:22:18.292Z"
        }
      ],
      "finalizado": false,
      "createdAt": "2026-10-14T19:22:10.073Z",
      "updatedAt": "2026-10-14T19:22:18.327Z",
      "__v": 0
    }
  ],
  "pagina": 1,
  "limite": 20,
  "total": 1,
  "totalPaginas": 1
}
```

En este listado `colectivo` viene con su id y su nombre (`{ "_id": "...", "nombre": "Fundación Sur" }`), para mostrarlo sin otro pedido. En los perfiles, las habilidades son ids.

### GET `/proyectos/:id`

**Respuesta 200:** objeto proyecto (igual forma que arriba)

**Errores:**

| Status | code          | Cuándo                           |
| ------ | ------------- | -------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id |

### GET `/colectivos/:colectivoId/proyectos`

Proyectos publicados por un colectivo, en todos sus estados (abiertos, con búsqueda cerrada y finalizados). Lo usan la página pública del colectivo y su panel.

**Respuesta 200:** paginada (ver [Paginación](#info-general)), con la misma forma que `GET /proyectos` (`colectivo` viene con su id y su nombre). Parámetros opcionales: `?pagina=1&limite=20`.

**Errores:**

| Status | code          | Cuándo                                       |
| ------ | ------------- | -------------------------------------------- |
| 404    | `ERR-NOT-305` | No existe un colectivo con ese id            |
| 400    | `ERR-VAL-002` | `pagina` no es un entero mayor o igual a 1   |
| 400    | `ERR-VAL-003` | `limite` no es un entero entre 1 y el máximo |

### POST `/proyectos`

**Body:**

| Campo                 | Tipo     | Requerido | Notas                                                                                         |
| --------------------- | -------- | --------- | --------------------------------------------------------------------------------------------- |
| `titulo`              | string   | sí        | no puede repetirse dentro del mismo colectivo                                                 |
| `descripcion`         | string   | sí        |                                                                                               |
| `perfiles`            | object[] | sí        | al menos un perfil (ver abajo)                                                                |
| `colectivo`           | string   | sí        | **nombre** del colectivo existente (no id, no objeto)                                         |
| `urlSistema`          | string   | sí        | URL válida del sistema en funcionamiento                                                      |
| `urlDonaciones`       | string   | no        | URL externa para contribuciones económicas (HTTP/HTTPS)                                       |
| `fechaCierre`         | date     | no        | fecha en que el proyecto se finaliza automáticamente (proceso programado, revisa cada minuto) |
| `fechaLimiteBusqueda` | date     | no        | fecha límite para recibir postulaciones; vencida, se responde `ERR-EST-1006`                  |

**Cada perfil:**

| Campo                     | Tipo          | Requerido | Notas                                                              |
| ------------------------- | ------------- | --------- | ------------------------------------------------------------------ |
| `descripcion`             | string        | sí        |                                                                    |
| `habilidadesRequeridas`   | string[]      | sí        | al menos una; **códigos** de habilidades existentes                |
| `habilidadesOpcionales`   | string[]      | sí        | al menos una; **códigos** de habilidades existentes                |
| `horas`                   | number        | sí        |                                                                    |
| `tipoDeCompromiso`        | string (enum) | sí        | uno de: `total`, `semanal`, `mensual`                              |
| `modalidadDeColaboracion` | string (enum) | sí        | uno de: `gratuita`, `incentivo_economico`, `contratacion_eventual` |

**Ejemplo:**

```json
{
  "titulo": "Sitio web institucional",
  "descripcion": "Sitio de la fundación",
  "colectivo": "Fundación Ejemplo",
  "urlSistema": "[https://fundacion.org](https://fundacion.org)",
  "perfiles": [
    {
      "descripcion": "Desarrollo front",
      "habilidadesRequeridas": ["desarrollo_web_react"],
      "habilidadesOpcionales": ["testing_e_2_e"],
      "horas": 5,
      "tipoDeCompromiso": "mensual",
      "modalidadDeColaboracion": "gratuita"
    }
  ]
}
```

**Respuesta 201:** el proyecto creado (misma forma que el `GET`), abierto y sin logros. También queda agregado a la lista `proyectos` de su colectivo.

**Errores:**

| Status | code          | Cuándo                                                            |
| ------ | ------------- | ----------------------------------------------------------------- |
| 400    | `ERR-VAL-101` | Falta `titulo`                                                    |
| 400    | `ERR-VAL-102` | Falta `descripcion`                                               |
| 400    | `ERR-VAL-103` | Falta `perfiles`, no es un array o está vacío                     |
| 400    | `ERR-VAL-107` | Falta `colectivo`                                                 |
| 400    | `ERR-VAL-112` | `colectivo` no es un string (nombre)                              |
| 400    | `ERR-VAL-115` | Falta `urlSistema` o no es una URL válida                         |
| 400    | `ERR-VAL-116` | `urlDonaciones` no es una URL válida con protocolo HTTP o HTTPS   |
| 400    | `ERR-VAL-601` | Falta la `descripcion` de un perfil                               |
| 400    | `ERR-VAL-602` | Faltan `habilidadesRequeridas` o está vacío                       |
| 400    | `ERR-VAL-603` | Faltan `habilidadesOpcionales` o está vacío                       |
| 400    | `ERR-VAL-604` | Faltan `horas`                                                    |
| 400    | `ERR-VAL-605` | Falta `tipoDeCompromiso`                                          |
| 400    | `ERR-VAL-606` | Falta `modalidadDeColaboracion`                                   |
| 400    | `ERR-VAL-607` | `habilidadesRequeridas` no es un array de strings                 |
| 400    | `ERR-VAL-608` | `habilidadesOpcionales` no es un array de strings                 |
| 400    | `ERR-VAL-609` | `tipoDeCompromiso` no es un valor válido                          |
| 400    | `ERR-VAL-610` | `modalidadDeColaboracion` no es un valor válido                   |
| 400    | `ERR-NOT-306` | No existe un colectivo con ese nombre                             |
| 400    | `ERR-VAL-208` | Alguno de los códigos de habilidad no existe                      |
| 400    | `ERR-VAL-001` | Algún campo de texto no es de tipo string, u `horas` no es número |
| 409    | `ERR-CSR-110` | El colectivo ya tiene un proyecto con ese título                  |

### PATCH `/proyectos/:id`

Permite finalizar el proyecto (cierre manual) y/o actualizar el enlace externo de donaciones (`urlDonaciones`). Después de finalizarlo ya no se pueden anotar colaboradoras ni cargar logros.

**Body:**

| Campo           | Tipo           | Requerido | Notas                                                                                                                                                        |
| --------------- | -------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `finalizado`    | boolean        | no        | Debe ser `true`. No se puede volver a abrir un proyecto finalizado.                                                                                          |
| `urlDonaciones` | string \| null | no        | URL válida (HTTP o HTTPS) para recibir contribuciones económicas. Si se envía `null` o `""`, se elimina el enlace. Si se omite, se conserva el valor actual. |

Al menos uno de los campos debe estar presente en el cuerpo de la petición.

**Ejemplo - Modificar o agregar URL de donaciones:**

```json
{
  "urlDonaciones": "https://cafecito.app/fundacion"
}
```

**Ejemplo - Eliminar URL de donaciones:**

```json
{
  "urlDonaciones": null
}
```

**Ejemplo - Finalizar proyecto:**

```json
{
  "finalizado": true
}
```

**Respuesta 200:** el proyecto actualizado (misma forma que el `GET`).

**Errores:**

| Status | code          | Cuándo                                                                                 |
| ------ | ------------- | -------------------------------------------------------------------------------------- |
| 400    | `ERR-VAL-001` | El body está vacío, contiene campos no permitidos o `finalizado` es distinto de `true` |
| 400    | `ERR-VAL-116` | `urlDonaciones` no es una URL válida con protocolo HTTP o HTTPS                        |
| 400    | `ERR-EST-109` | El proyecto ya estaba finalizado                                                       |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id                                                       |

---

## Perfiles

Los perfiles existen solo dentro de un proyecto, así que todas las rutas cuelgan de `/proyectos/:idProyecto`.

| Método | Path                                        | Descripción                     |
| ------ | ------------------------------------------- | ------------------------------- |
| GET    | `/proyectos/:idProyecto/perfiles`           | Lista los perfiles del proyecto |
| POST   | `/proyectos/:idProyecto/perfiles`           | Agrega un perfil al proyecto    |
| GET    | `/proyectos/:idProyecto/perfiles/:idPerfil` | Obtiene un perfil por id        |
| PATCH  | `/proyectos/:idProyecto/perfiles/:idPerfil` | Modifica un perfil              |
| DELETE | `/proyectos/:idProyecto/perfiles/:idPerfil` | Elimina un perfil               |

### GET `/proyectos/:idProyecto/perfiles`

**Respuesta 200:** array de perfiles (misma forma que `perfiles` en el `GET` de proyecto)

**Errores:**

| Status | code          | Cuándo                           |
| ------ | ------------- | -------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id |

### GET `/proyectos/:idProyecto/perfiles/:idPerfil`

**Respuesta 200:** objeto perfil

**Errores:**

| Status | code                          | Cuándo                                    |
| ------ | ----------------------------- | ----------------------------------------- |
| 404    | `ERR-NOT-108`                 | No existe un proyecto con ese id          |
| 400    | `ERR-VAL-002` / `ERR-VAL-003` | Parámetros de paginación inválidos        |
| 404    | `ERR-NOT-611`                 | El proyecto no tiene un perfil con ese id |

### POST `/proyectos/:idProyecto/perfiles`

**Body:** igual que cada perfil en `POST /proyectos` (`descripcion`, `habilidadesRequeridas`, `habilidadesOpcionales`, `horas`, `tipoDeCompromiso`, `modalidadDeColaboracion`). Las habilidades se indican por **código**.

**Respuesta 201:** el perfil creado, con su `_id` y las habilidades como ids.

```json
{
  "_id": "6acfd66264d02459ba8dc6a5",
  "descripcion": "Tester",
  "habilidadesRequeridas": ["6acfd66164d02459ba8dc69d"],
  "habilidadesOpcionales": ["6acfd66164d02459ba8dc69c"],
  "horas": 5,
  "tipoDeCompromiso": "mensual",
  "modalidadDeColaboracion": "gratuita",
  "createdAt": "2026-10-14T19:22:10.179Z",
  "updatedAt": "2026-10-14T19:22:10.179Z"
}
```

> **Ojo:** hoy no se verifica que el proyecto exista. Con un id válido pero inexistente, responde `201` con `null`.

**Errores:** los mismos de validación de perfil que en `POST /proyectos` (`ERR-VAL-601` a `ERR-VAL-610`, `ERR-VAL-001`), y `ERR-VAL-207` si algún código de habilidad no existe.

### PATCH `/proyectos/:idProyecto/perfiles/:idPerfil`

Modificación parcial: se manda solo lo que cambia, pero al menos un campo. Si vienen `habilidadesRequeridas` u `habilidadesOpcionales`, se indican por **código** y reemplazan la lista anterior.

```json
{ "horas": 8, "habilidadesOpcionales": ["desarrollo_web_react"] }
```

**Respuesta 200:** el perfil actualizado.

**Errores:**

| Status | code                          | Cuándo                                        |
| ------ | ----------------------------- | --------------------------------------------- |
| 400    | `ERR-VAL-001`                 | El body está vacío o un campo es de otro tipo |
| 400    | `ERR-VAL-601` a `ERR-VAL-610` | Algún campo enviado no pasa la validación     |
| 400    | `ERR-VAL-208`                 | Algún código de habilidad no existe           |
| 404    | `ERR-NOT-108`                 | No existe un proyecto con ese id              |
| 404    | `ERR-NOT-611`                 | El proyecto no tiene un perfil con ese id     |

### DELETE `/proyectos/:idProyecto/perfiles/:idPerfil`

**Respuesta 200:** el perfil eliminado.

**Errores:**

| Status | code          | Cuándo                                    |
| ------ | ------------- | ----------------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id          |
| 404    | `ERR-NOT-611` | El proyecto no tiene un perfil con ese id |

---

## Logros

Los logros dan trazabilidad al avance del proyecto. Cada uno aporta un porcentaje de concreción, y la suma de los logros de un proyecto no puede superar 100%. El enlace al sistema en funcionamiento es el `urlSistema` del proyecto.

Los `GET` son públicos. Cargar, modificar y eliminar logros pide el token del **colectivo dueño** del proyecto: sin token responde 401, y con el token de otra cuenta responde 403.

| Método | Path                                     | Descripción                   |
| ------ | ---------------------------------------- | ----------------------------- |
| GET    | `/proyectos/:proyectoId/logros`          | Lista los logros del proyecto |
| POST   | `/proyectos/:proyectoId/logros`          | Carga un logro en un proyecto |
| GET    | `/proyectos/:proyectoId/logros/:logroId` | Obtiene un logro por id       |
| PATCH  | `/proyectos/:proyectoId/logros/:logroId` | Modifica un logro             |
| DELETE | `/proyectos/:proyectoId/logros/:logroId` | Elimina un logro              |

### GET `/proyectos/:proyectoId/logros`

**Respuesta 200:** array de logros (misma forma que la respuesta del `POST`).

**Errores:**

| Status | code          | Cuándo                           |
| ------ | ------------- | -------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id |

### POST `/proyectos/:proyectoId/logros`

**Body:**

| Campo             | Tipo   | Requerido | Notas                                  |
| ----------------- | ------ | --------- | -------------------------------------- |
| `descripcion`     | string | sí        | no puede estar vacío                   |
| `porcentaje`      | number | sí        | mayor que 0 y menor o igual a 100      |
| `urlCodigoFuente` | string | sí        | URL válida del código fuente (público) |

**Respuesta 201:**

```json
{
  "_id": "6acfd66a64d02459ba8dc6a9",
  "descripcion": "MVP publicado",
  "porcentaje": 60,
  "urlCodigoFuente": "[https://github.com/fundacion/web](https://github.com/fundacion/web)",
  "createdAt": "2026-10-14T19:22:18.292Z",
  "updatedAt": "2026-10-14T19:22:18.292Z"
}
```

**Errores:**

| Status | code          | Cuándo                                                    |
| ------ | ------------- | --------------------------------------------------------- |
| 400    | `ERR-VAL-901` | Falta `descripcion`, está vacía o no es texto             |
| 400    | `ERR-VAL-902` | Falta `porcentaje`, no es número o está fuera de (0, 100] |
| 400    | `ERR-VAL-903` | Falta `urlCodigoFuente` o no es una URL válida            |
| 400    | `ERR-EST-109` | El proyecto está finalizado                               |
| 400    | `ERR-EST-113` | Con este logro, el total del proyecto superaría 100%      |
| 401    | —             | Falta el token o es inválido                              |
| 403    | —             | El proyecto es de otro colectivo, o no es un colectivo    |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id                          |

### GET `/proyectos/:proyectoId/logros/:logroId`

**Respuesta 200:** el logro.

**Errores:**

| Status | code          | Cuándo                                   |
| ------ | ------------- | ---------------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id         |
| 404    | `ERR-NOT-114` | El proyecto no tiene un logro con ese id |

### PATCH `/proyectos/:proyectoId/logros/:logroId`

Modificación parcial: se manda solo lo que cambia. Los campos que vienen se validan igual que en el alta.

```json
{ "porcentaje": 70 }
```

Para el tope de 100% se cuenta el porcentaje **nuevo** del logro en lugar del anterior. Por ejemplo, con logros de 50% y 30%, el segundo se puede llevar a 50%, pero no a 51%.

**Respuesta 200:** el logro actualizado.

**Errores:**

| Status | code          | Cuándo                                              |
| ------ | ------------- | --------------------------------------------------- |
| 400    | `ERR-VAL-901` | `descripcion` vacía o no es texto                   |
| 400    | `ERR-VAL-902` | `porcentaje` no es número o está fuera de (0, 100]  |
| 400    | `ERR-VAL-903` | `urlCodigoFuente` no es una URL válida              |
| 400    | `ERR-EST-109` | El proyecto está finalizado                         |
| 400    | `ERR-EST-113` | Con el cambio, el total del proyecto superaría 100% |
| 401    | —             | Falta el token o es inválido                        |
| 403    | —             | El proyecto es de otro colectivo                    |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id                    |
| 404    | `ERR-NOT-114` | El proyecto no tiene un logro con ese id            |

### DELETE `/proyectos/:proyectoId/logros/:logroId`

**Respuesta 200:** el logro eliminado.

**Errores:**

| Status | code          | Cuándo                                   |
| ------ | ------------- | ---------------------------------------- |
| 400    | `ERR-EST-109` | El proyecto está finalizado              |
| 401    | —             | Falta el token o es inválido             |
| 403    | —             | El proyecto es de otro colectivo         |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id         |
| 404    | `ERR-NOT-114` | El proyecto no tiene un logro con ese id |

---

## Colaboraciones

> **Cambio:** ya no existe `POST /colaboraciones`. Las colaboraciones se crean al **aceptar una postulación** (`PATCH /postulaciones/:postulacionId` con `estado: \"aceptada\"`, ver [Postulaciones](#postulaciones)).

| Método | Path                                                   | Descripción                                     |
| ------ | ------------------------------------------------------ | ----------------------------------------------- |
| GET    | `/colaboraciones`                                      | Lista todas las colaboraciones                  |
| GET    | `/colaboraciones/:id`                                  | Obtiene una colaboración por id                 |
| DELETE | `/colaboraciones/:id`                                  | Da de baja una colaboración (baja lógica)       |
| GET    | `/colaboradoras/:personaColaboradoraId/colaboraciones` | Historial de colaboraciones de una persona      |
| GET    | `/proyectos/:proyectoId/colaboraciones`                | Equipo de un proyecto (activas y dadas de baja) |

### GET `/colaboraciones`

**Respuesta 200:** array de colaboraciones con la persona y el proyecto completos.

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6a7",
    "personaColaboradora": null,
    "proyecto": {
      "_id": "6acfd66264d02459ba8dc6a2",
      "titulo": "Sitio web institucional",
      "...": "..."
    },
    "perfil": "6acfd66264d02459ba8dc6a3",
    "anonima": true,
    "activo": true,
    "createdAt": "2026-10-14T19:22:18.224Z",
    "updatedAt": "2026-10-14T19:22:18.224Z",
    "__v": 0
  }
]
```

**Contribuciones anónimas:** si `anonima` es `true`, la colaboración figura igual, pero `personaColaboradora` es `null`. Si no es anónima, la persona aparece sin sus medios de contacto.

`GET /colaboraciones` lista solo las colaboraciones **activas** (`activo: true`). `GET /colaboraciones/:id` también devuelve las dadas de baja, con `activo: false`, `fechaBaja` y, si corresponde, `bajaPor` (`persona` o `colectivo`).

### GET `/colaboraciones/:id`

**Respuesta 200:** objeto colaboración (igual forma que arriba)

**Errores:**

| Status | code          | Cuándo                                |
| ------ | ------------- | ------------------------------------- |
| 404    | `ERR-NOT-506` | No existe una colaboración con ese id |

### DELETE `/colaboraciones/:id`

Baja lógica: la colaboración queda con `activo: false` y `fechaBaja`, deja de aparecer en `GET /colaboraciones` y libera el cupo del perfil.

Parámetro de query opcional `por=persona` o `por=colectivo`: registra quién dio la baja (queda en `bajaPor`). Ejemplo: `DELETE /colaboraciones/6acf...a7?por=colectivo`.

**Respuesta 200:**

```json
{ "message": "Colaboración desactivada correctamente" }
```

**Errores:**

| Status | code          | Cuándo                                 |
| ------ | ------------- | -------------------------------------- |
| 404    | `ERR-NOT-506` | No existe una colaboración con ese id  |
| 400    | `ERR-VAL-509` | `por` no es `persona` ni `colectivo`   |
| 409    | `ERR-EST-508` | La colaboración ya estaba dada de baja |

### GET `/colaboradoras/:personaColaboradoraId/colaboraciones`

Historial completo de la persona: activas y dadas de baja, **incluidas sus colaboraciones anónimas** (es su propio historial). Ordenadas de la más nueva a la más vieja. El proyecto viene adentro, con `titulo`, `finalizado`, `busquedaCerrada`, `logros`, `perfiles` y `colectivo: { _id, nombre }`.

**Respuesta 200:**

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6a7",
    "personaColaboradora": "6acfd66164d02459ba8dc6a0",
    "proyecto": {
      "_id": "6acfd66264d02459ba8dc6a2",
      "titulo": "Sitio web institucional",
      "colectivo": { "_id": "6acfd66164d02459ba8dc69f", "nombre": "Fundación Sur" },
      "finalizado": false,
      "...": "..."
    },
    "perfil": "6acfd66264d02459ba8dc6a3",
    "anonima": true,
    "activo": false,
    "fechaBaja": "2026-11-02T10:00:00.000Z",
    "bajaPor": "persona"
  }
]
```

**Errores:**

| Status | code          | Cuándo                                |
| ------ | ------------- | ------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una colaboradora con ese id |

### GET `/proyectos/:proyectoId/colaboraciones`

Equipo del proyecto: activas y dadas de baja (filtrar por `activo` para el equipo actual). En las anónimas `personaColaboradora` es `null`; en las demás trae `_id`, `nombreFantasia`, `habilidades` y `presentacion`, sin medios de contacto.

**Respuesta 200:** array de colaboraciones (`_id`, `personaColaboradora`, `proyecto` (id), `perfil`, `anonima`, `activo`, `fechaBaja`, `bajaPor`).

**Errores:**

| Status | code          | Cuándo                           |
| ------ | ------------- | -------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id |

---

## Postulaciones

Flujo para sumarse a un proyecto: la persona colaboradora **se postula** a un perfil; el colectivo la **acepta** (se crea la colaboración) o la **rechaza**.

| Método | Path                                                      | Descripción                                   |
| ------ | --------------------------------------------------------- | --------------------------------------------- |
| POST   | `/proyectos/:proyectoId/perfiles/:perfilId/postulaciones` | Una colaboradora se postula a un perfil       |
| PATCH  | `/postulaciones/:postulacionId`                           | El colectivo acepta o rechaza una postulación |
| GET    | `/colaboradoras/:id/postulaciones`                        | Postulaciones hechas por una colaboradora     |
| GET    | `/colectivos/:colectivoId/postulaciones`                  | Postulaciones recibidas por un colectivo      |

Estados (`EstadoPostulacion`): `pendiente` → `aceptada` | `rechazada`. Toda postulación nace `pendiente` y se resuelve una sola vez.

### POST `/proyectos/:proyectoId/perfiles/:perfilId/postulaciones`

**Body:**

| Campo                   | Tipo    | Requerido | Notas                                                                              |
| ----------------------- | ------- | --------- | ---------------------------------------------------------------------------------- |
| `personaColaboradoraId` | string  | sí        | id de la persona que se postula                                                    |
| `anonima`               | boolean | no        | si es `true`, la colaboración que se cree al aceptar será anónima. Default `false` |

**Reglas de negocio:**

- La persona debe tener al menos una de las **habilidades requeridas** del perfil (las opcionales no cuentan).
- El proyecto no puede estar finalizado ni tener la búsqueda cerrada (`busquedaCerrada: true` o `fechaLimiteBusqueda` vencida).
- No puede existir otra postulación de la misma persona para el mismo perfil.

**Respuesta 201:** la postulación con `estado: "pendiente"`; la persona, el proyecto y el perfil vienen completos.

```json
{
  "id": "6acfd66a64d02459ba8dc6b1",
  "personaColaboradora": {
    "_id": "6acfd66264d02459ba8dc6a2",
    "nombreFantasia": "DevNeko",
    "...": "..."
  },
  "colectivo": "6acfd66264d02459ba8dc6a0",
  "proyecto": {
    "_id": "6acfd66264d02459ba8dc6a1",
    "titulo": "Plataforma de Donaciones",
    "...": "..."
  },
  "perfil": {
    "_id": "6acfd66264d02459ba8dc6a3",
    "descripcion": "Desarrollo frontend",
    "...": "..."
  },
  "anonima": false,
  "estado": "pendiente"
}
```

**Errores:**

| Status | code           | Cuándo                                                        |
| ------ | -------------- | ------------------------------------------------------------- |
| 400    | `ERR-VAL-1001` | Falta `personaColaboradoraId`                                 |
| 400    | `ERR-VAL-1002` | `anonima` no es booleano                                      |
| 400    | `ERR-VAL-1007` | La persona no tiene ninguna habilidad requerida por el perfil |
| 404    | `ERR-NOT-405`  | No existe la persona colaboradora                             |
| 404    | `ERR-NOT-108`  | No existe el proyecto                                         |
| 404    | `ERR-NOT-611`  | El proyecto no tiene un perfil con ese id                     |
| 409    | `ERR-EST-1008` | Ya existe una postulación de esa persona para ese perfil      |
| 409    | `ERR-EST-1005` | El proyecto está finalizado                                   |
| 409    | `ERR-EST-1006` | La búsqueda del proyecto está cerrada                         |

### PATCH `/postulaciones/:postulacionId`

El colectivo resuelve una postulación `pendiente`.

**Body:**

| Campo    | Tipo   | Requerido | Notas                                              |
| -------- | ------ | --------- | -------------------------------------------------- |
| `estado` | string | sí        | `aceptada` o `rechazada` (no distingue mayúsculas) |

- **`aceptada`:** se crea automáticamente la colaboración (respetando `cantidadMaxima` del perfil) y después se marca la postulación. Si la creación falla (cupo completo, proyecto finalizado), la postulación **queda pendiente**.
- **`rechazada`:** solo cambia el estado.

**Respuesta 200:** la postulación actualizada (referencias como ids).

```json
{
  "_id": "6acfd66a64d02459ba8dc6b1",
  "personaColaboradora": "6acfd66264d02459ba8dc6a2",
  "colectivo": "6acfd66264d02459ba8dc6a0",
  "proyecto": "6acfd66264d02459ba8dc6a1",
  "perfil": "6acfd66264d02459ba8dc6a3",
  "anonima": false,
  "estado": "aceptada"
}
```

> `fechaResolucion` existe en el modelo, pero hoy no se completa al resolver.

**Errores:**

| Status | code           | Cuándo                                            |
| ------ | -------------- | ------------------------------------------------- |
| 400    | `ERR-VAL-1003` | Falta `estado`                                    |
| 400    | `ERR-VAL-1004` | `estado` no es `aceptada` ni `rechazada`          |
| 404    | `ERR-NOT-1009` | No existe la postulación                          |
| 409    | `ERR-EST-1010` | La postulación ya fue resuelta                    |
| 409    | `ERR-EST-507`  | Al aceptar: se completó el cupo máximo del perfil |
| 409    | `ERR-EST-505`  | Al aceptar: el proyecto está finalizado           |

### GET `/colaboradoras/:id/postulaciones`

**Respuesta 200:** postulaciones de la persona, en cualquier estado (`[]` si no tiene).

```json
[
  {
    "id": "6acfd66a64d02459ba8dc6b1",
    "proyecto": "Plataforma de Donaciones",
    "proyectoId": "6acfd66264d02459ba8dc6a2",
    "perfil": "Desarrollo frontend",
    "perfilId": "6acfd66264d02459ba8dc6a3",
    "estado": "pendiente",
    "anonima": false
  }
]
```

`proyecto` es el título y `perfil` la descripción del perfil.

**Errores:**

| Status | code          | Cuándo                                        |
| ------ | ------------- | --------------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id |

### GET `/colectivos/:colectivoId/postulaciones`

**Query params:**

| Param    | Tipo   | Requerido | Notas                                                                         |
| -------- | ------ | --------- | ----------------------------------------------------------------------------- |
| `estado` | string | no        | `pendiente`, `aceptada` o `rechazada`. No se valida: otro valor devuelve `[]` |

**Respuesta 200:**

```json
[
  {
    "id": "6acfd66a64d02459ba8dc6b1",
    "personaColaboradora": {
      "id": "6acfd66264d02459ba8dc6a2",
      "nombreFantasia": "DevNeko",
      "habilidades": [
        {
          "_id": "6acfd66264d02459ba8dc6a9",
          "titulo": "Programación en JavaScript",
          "codigo": "programacion_en_java_script"
        }
      ],
      "presentacion": "Desarrolladora Frontend apasionada por proyectos comunitarios."
    },
    "proyecto": "Plataforma de Donaciones",
    "proyectoId": "6acfd66264d02459ba8dc6a2",
    "perfil": "Desarrollo frontend",
    "perfilId": "6acfd66264d02459ba8dc6a3",
    "estado": "pendiente"
  }
]
```

**Errores:**

| Status | code          | Cuándo                            |
| ------ | ------------- | --------------------------------- |
| 404    | `ERR-NOT-305` | No existe un colectivo con ese id |

---

## Búsquedas

| Método | Path                                                              | Descripción                                                   |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| GET    | `/proyectos/:idProyecto/perfiles/:idPerfil/colaboradoras-acordes` | Colaboradoras que encajan con un perfil                       |
| GET    | `/colaboradoras/:id/proyectos-acordes`                            | Proyectos que encajan con las habilidades de una colaboradora |

### GET `/proyectos/:idProyecto/perfiles/:idPerfil/colaboradoras-acordes`

Devuelve las personas colaboradoras que tienen al menos una de las **habilidades requeridas** del perfil.

**Respuesta 200:** página de personas colaboradoras (misma forma que `GET /colaboradoras`, sin contactos). Acepta `?pagina=&limite=` (ver [Paginación](#info-general)).

**Errores:**

| Status | code          | Cuándo                                    |
| ------ | ------------- | ----------------------------------------- |
| 404    | `ERR-NOT-108` | No existe un proyecto con ese id          |
| 404    | `ERR-NOT-611` | El proyecto no tiene un perfil con ese id |

### GET `/colaboradoras/:id/proyectos-acordes`

Devuelve los proyectos **no finalizados** que tienen al menos un perfil que requiere alguna de las habilidades de la colaboradora.

**Respuesta 200:** página de proyectos (misma forma que `GET /proyectos`). Acepta `?pagina=&limite=` (ver [Paginación](#info-general)).

**Errores:**

| Status | code          | Cuándo                                        |
| ------ | ------------- | --------------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id |

---

## Mensajes

| Método | Path                                             | Descripción                                    |
| ------ | ------------------------------------------------ | ---------------------------------------------- |
| POST   | `/colectivos/:colectivoId/mensajes`              | Un colectivo envía un mensaje interno          |
| GET    | `/colaboradoras/:personaColaboradoraId/mensajes` | Bandeja de entrada de una persona colaboradora |

### POST `/colectivos/:colectivoId/mensajes`

Guarda el mensaje en la bandeja de la persona y lo **replica por email** a los contactos de tipo `email` que tenga registrados. Si el envío del mail falla, el mensaje interno se guarda igual. Los contactos `sms` y `whatsapp` todavía no envían nada real.

**Body:**

| Campo                   | Tipo   | Requerido | Notas                 |
| ----------------------- | ------ | --------- | --------------------- |
| `personaColaboradoraId` | string | sí        | id de la destinataria |
| `texto`                 | string | sí        | no puede estar vacío  |

**Respuesta 201:**

```json
{
  "id": "6acfd66a64d02459ba8dc6a8",
  "personaColaboradora": "devSolidario",
  "texto": "¡Hola! Tu perfil encaja con nuestro proyecto.",
  "date": "2026-10-14T19:22:18.253Z"
}
```

`personaColaboradora` es el nombre de fantasía de la destinataria.

**Errores:**

| Status | code          | Cuándo                                          |
| ------ | ------------- | ----------------------------------------------- |
| 400    | `ERR-VAL-802` | Falta `personaColaboradoraId`                   |
| 400    | `ERR-VAL-803` | Falta `texto` o está vacío                      |
| 400    | `ERR-VAL-804` | `texto` no es de tipo string                    |
| 403    | `ERR-EST-801` | La persona tiene `bloquearMensajeInterno: true` |
| 404    | `ERR-NOT-305` | No existe el colectivo                          |
| 404    | `ERR-NOT-405` | No existe la persona colaboradora               |

### GET `/colaboradoras/:personaColaboradoraId/mensajes`

**Respuesta 200:** mensajes recibidos, del más viejo al más nuevo.

```json
[
  {
    "id": "6acfd66a64d02459ba8dc6a8",
    "colectivo": "Fundación Ejemplo",
    "texto": "¡Hola! Tu perfil encaja con nuestro proyecto.",
    "date": "2026-10-14T19:22:18.253Z"
  }
]
```

`colectivo` es el nombre del colectivo que envió el mensaje.

**Errores:**

| Status | code          | Cuándo                                        |
| ------ | ------------- | --------------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id |

---

## Notificaciones

Avisos **automáticos** que genera el sistema cuando un proyecto y una persona colaboradora coinciden en habilidades. No se crean por API: solo se consultan.

| Evento                                           | A quién se notifica                                              |
| ------------------------------------------------ | ---------------------------------------------------------------- |
| Se crea un proyecto (`POST /proyectos`)          | Personas colaboradoras con habilidades acordes a algún perfil    |
| Se crea una colaboradora (`POST /colaboradoras`) | Colectivos con proyectos acordes a las habilidades de la persona |

No se repite la notificación para el mismo proyecto, persona y destinatario. Se listan de la más nueva a la más vieja.

| Método | Path                                            | Descripción                        |
| ------ | ----------------------------------------------- | ---------------------------------- |
| GET    | `/colaboradoras/:colaboradoraId/notificaciones` | Notificaciones de una colaboradora |
| GET    | `/colectivos/:colectivoId/notificaciones`       | Notificaciones de un colectivo     |

### GET `/colaboradoras/:colaboradoraId/notificaciones`

**Respuesta 200:** (`[]` si no tiene)

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6c1",
    "personaColaboradora": "6acfd66264d02459ba8dc6a2",
    "colectivo": "6acfd66264d02459ba8dc6a0",
    "proyecto": { "_id": "6acfd66264d02459ba8dc6a1", "titulo": "Plataforma de Donaciones" },
    "destinatario": "persona",
    "texto": "Hola Lucía!, se publico el proyecto \" Plataforma de Donaciones \" del colectivo Colectivo Ambiental CABA que busca perfiles acordes a tus habilidades",
    "createdAt": "2026-10-14T19:22:18.224Z"
  }
]
```

**Errores:**

| Status | code          | Cuándo                                        |
| ------ | ------------- | --------------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id |

### GET `/colectivos/:colectivoId/notificaciones`

**Respuesta 200:** (`[]` si no tiene) igual forma, pero `destinatario` es `colectivo` y `personaColaboradora` viene con `_id` y `nombreFantasia`.

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6c2",
    "personaColaboradora": { "_id": "6acfd66264d02459ba8dc6a2", "nombreFantasia": "DevNeko" },
    "colectivo": "6acfd66264d02459ba8dc6a0",
    "proyecto": { "_id": "6acfd66264d02459ba8dc6a1", "titulo": "Plataforma de Donaciones" },
    "destinatario": "colectivo",
    "texto": "Hola Colectivo Ambiental CABA!, hay una nueva persona colaboradora \" DevNeko \" la cual tiene habilidades acordes al proyecto \" Plataforma de Donaciones \"",
    "createdAt": "2026-10-14T19:22:18.224Z"
  }
]
```

**Errores:**

| Status | code          | Cuándo                            |
| ------ | ------------- | --------------------------------- |
| 404    | `ERR-NOT-305` | No existe un colectivo con ese id |

---

## Denuncias

Permite que una persona que haya participado en un proyecto con una organización denuncie a la misma por mal comportamiento. Queda a criterio del equipo administrativo evaluar la denuncia.

> **Autenticación:** denunciar pide el token de la **persona colaboradora** de esa colaboración. Las rutas bajo `/admin/` piden el rol `admin` de Keycloak.

| Método | Path                           | Descripción                                                           |
| ------ | ------------------------------ | --------------------------------------------------------------------- |
| POST   | `/colaboraciones/:id/denuncia` | Registra una denuncia contra el colectivo asociado a una colaboración |
| GET    | `/admin/denuncias`             | Lista global de denuncias para evaluación administrativa              |
| GET    | `/admin/denuncias/:id`         | Detalle de una denuncia junto a la colaboración y contacto            |
| PATCH  | `/admin/denuncias/:id/estado`  | Actualiza el estado administrativo de una denuncia                    |

### POST `/colaboraciones/:id/denuncia`

Registra una denuncia contra el colectivo responsable del proyecto en el cual se participó. El colectivo no se selecciona libremente sino que se deduce automáticamente a partir de la colaboración (`Colaboración -> Proyecto -> Colectivo`).

**Body:**

| Campo         | Tipo   | Requerido | Notas                                 |
| ------------- | ------ | --------- | ------------------------------------- |
| `descripcion` | string | sí        | Explicación de lo ocurrido (no vacío) |

**Reglas de negocio:**

- La colaboración debe existir.
- Solo la persona colaboradora de esa colaboración puede denunciar (se toma del token).
- La colaboración debe acreditar participación real en el proyecto (tanto colaboraciones activas como finalizadas / dadas de baja son válidas).
- El proyecto debe tener un colectivo asociado.
- Solo se permite una denuncia por colaboración (duplicados son rechazados).
- La denuncia se crea con estado inicial `pendiente`.
- **Privacidad:** La denuncia no almacena directamente datos personales (`denunciante` ni `personaId`). La respuesta operativa no expone datos personales.

**Respuesta 201:**

```json
{
  "id": "60c72b2f9b1d8b2bad000001",
  "_id": "60c72b2f9b1d8b2bad000001",
  "descripcion": "Incumplimiento reiterado de acuerdos",
  "fecha": "2026-10-31T03:30:00.000Z",
  "estado": "pendiente",
  "colaboracionId": "6acfd66a64d02459ba8dc6a7"
}
```

**Errores:**

| Status | code           | Cuándo                                                   |
| ------ | -------------- | -------------------------------------------------------- |
| 400    | `ERR-VAL-1201` | Falta la descripción o está vacía                        |
| 400    | `ERR-EST-1202` | La colaboración no acredita participación real           |
| 400    | `ERR-EST-1204` | El proyecto no tiene un colectivo asociado               |
| 401    | —              | Falta el token o es inválido                             |
| 403    | —              | Quien denuncia no es la persona de esa colaboración      |
| 404    | `ERR-NOT-506`  | No existe la colaboración                                |
| 404    | `ERR-NOT-305`  | No existe el colectivo responsable                       |
| 409    | `ERR-EST-1203` | Ya existe una denuncia registrada para esta colaboración |

### GET `/admin/denuncias`

Consulta global de denuncias embebidas en los distintos colectivos, optimizada mediante agregación sin transferir documentos completos de colectivos.

**Query params opcionales:**

- `estado`: filtra por estado (`pendiente`, `en_revision`, `resuelta`, `descartada`).
- `colectivoId`: solo las denuncias a ese colectivo (un id con formato inválido devuelve `[]`).

**Respuesta 200:** array de denuncias con información de su colectivo, de la más nueva a la más vieja.

```json
[
  {
    "_id": "60c72b2f9b1d8b2bad000001",
    "descripcion": "Incumplimiento reiterado de acuerdos",
    "fecha": "2026-10-31T03:30:00.000Z",
    "estado": "pendiente",
    "colaboracionId": "6acfd66a64d02459ba8dc6a7",
    "colectivoId": "6acfd66064d02459ba8dc695",
    "colectivoNombre": "Fundación Ejemplo"
  }
]
```

### GET `/admin/denuncias/:id`

Obtiene el detalle administrativo de una denuncia, permitiendo al equipo de la plataforma recomponer la colaboración asociada y los datos de contacto de la persona si fuera necesario contactarla. `colectivoActivo` es `false` si el colectivo denunciado ya fue dado de baja.

**Respuesta 200:**

```json
{
  "_id": "60c72b2f9b1d8b2bad000001",
  "descripcion": "Incumplimiento reiterado de acuerdos",
  "fecha": "2026-10-31T03:30:00.000Z",
  "estado": "pendiente",
  "colaboracionId": "6acfd66a64d02459ba8dc6a7",
  "colectivoId": "6acfd66064d02459ba8dc695",
  "colectivoNombre": "Fundación Ejemplo",
  "colectivoActivo": true,
  "colaboracion": {
    "_id": "6acfd66a64d02459ba8dc6a7",
    "personaColaboradora": {
      "nombreFantasia": "Ana",
      "contactos": [{ "tipo": "email", "valor": "ana@mail.com" }]
    },
    "proyecto": {
      "titulo": "Sitio web institucional"
    }
  }
}
```

**Errores:**

| Status | code           | Cuándo                                       |
| ------ | -------------- | -------------------------------------------- |
| 404    | `ERR-NOT-1105` | No existe una denuncia con ese identificador |

### PATCH `/admin/denuncias/:id/estado`

Permite al equipo administrativo actualizar el estado de evaluación de la denuncia.

**Body:**

| Campo    | Tipo   | Requerido | Valores permitidos                      |
| -------- | ------ | --------- | --------------------------------------- |
| `estado` | string | sí        | `en_revision`, `resuelta`, `descartada` |

**Errores:**

| Status | code           | Cuándo                                         |
| ------ | -------------- | ---------------------------------------------- |
| 400    | `ERR-VAL-1207` | Falta el campo `estado`                        |
| 400    | `ERR-VAL-1206` | El estado enviado no es válido para resolución |
| 404    | `ERR-NOT-1105` | No existe la denuncia a actualizar             |

---

## Valoraciones

Sistema de valoraciones mutuas entre colectivos y personas colaboradoras al finalizar una colaboración.

- **Regla de finalización:** Una valoración solo puede realizarse cuando la colaboración ha finalizado (el proyecto al que pertenece fue marcado como finalizado o la colaboración fue dada de baja/desactivada).
- **Mutuas y únicas:** Cada parte (colectivo y colaboradora) puede realizar como máximo **una** valoración por colaboración.
- **Puntaje y comentario:** El puntaje debe ser un entero entre 1 y 5. El comentario es opcional (hasta 500 caracteres).
- **Quién valora sale del token:** pide el token de una de las dos partes de la colaboración. Si es la persona colaboradora, valora al colectivo (`evaluador: "persona"`); si es el colectivo, valora a la persona (`evaluador: "colectivo"`). El autor y el destinatario se calculan a partir de la colaboración y nunca se reciben en el request.

| Método | Path                                                       | Descripción                                                                |
| ------ | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| POST   | `/valoraciones`                                            | Registra una valoración sobre una colaboración finalizada                  |
| GET    | `/personaColaboradora/:personaColaboradoraId/valoraciones` | Obtiene el historial público de valoraciones recibidas por la colaboradora |
| GET    | `/colectivo/:colectivoId/valoraciones`                     | Obtiene el historial público de valoraciones recibidas por el colectivo    |

### POST `/valoraciones`

**Body:**

```json
{
  "colaboracionId": "6acfd66a64d02459ba8dc6a8",
  "puntaje": 5,
  "comentario": "Excelente desempeño técnico y gran compromiso con la causa."
}
```

- `colaboracionId` (string ObjectId, requerido).
- `puntaje` (entero entre 1 y 5, requerido).
- `comentario` (string hasta 500 caracteres, opcional).

**Respuesta 201:**

```json
{
  "_id": "6acfd66a64d02459ba8dc6b0",
  "colaboracion": "6acfd66a64d02459ba8dc6a8",
  "evaluador": "colectivo",
  "puntaje": 5,
  "comentario": "Excelente desempeño técnico y gran compromiso con la causa.",
  "autor": "6acfd66a64d02459ba8dc6a9",
  "destinatario": "6acfd66a64d02459ba8dc6a7"
}
```

**Errores:**

| Status | code           | Cuándo                                                                   |
| ------ | -------------- | ------------------------------------------------------------------------ |
| 400    | `ERR-VAL-1301` | Falta el id de la colaboración                                           |
| 400    | `ERR-VAL-1306` | El puntaje no es un número entero                                        |
| 400    | `ERR-VAL-1307` | El puntaje está fuera del rango 1 a 5                                    |
| 400    | `ERR-VAL-1309` | El comentario supera los 500 caracteres                                  |
| 400    | `ERR-EST-1310` | La parte evaluadora ya calificó esta colaboración                        |
| 400    | `ERR-EST-1311` | La colaboración no ha finalizado (está activa y el proyecto no finalizó) |
| 401    | —              | Falta el token o es inválido                                             |
| 403    | —              | La cuenta no es la persona ni el colectivo de esa colaboración           |
| 404    | `ERR-NOT-506`  | No existe una colaboración con ese id                                    |

### GET `/personaColaboradora/:personaColaboradoraId/valoraciones`

Obtiene el historial público de valoraciones recibidas por la persona colaboradora (calificaciones emitidas por colectivos hacia ella). No expone datos de contacto privados ni identificadores internos de autor/destinatario.

**Query params opcionales:**

- `direccion`: `"recibidas"` (default), `"emitidas"` (valoraciones hechas por la persona), `"todas"`.

**Respuesta 200:**

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6b0",
    "colaboracion": "6acfd66a64d02459ba8dc6a8",
    "evaluador": "colectivo",
    "puntaje": 5,
    "comentario": "Excelente desempeño técnico y gran compromiso con la causa.",
    "createdAt": "2026-10-31T20:15:00.000Z"
  }
]
```

**Errores:**

| Status | code          | Cuándo                                        |
| ------ | ------------- | --------------------------------------------- |
| 404    | `ERR-NOT-405` | No existe una persona colaboradora con ese id |

### GET `/colectivo/:colectivoId/valoraciones`

Obtiene el historial público de valoraciones recibidas por el colectivo (calificaciones emitidas por colaboradoras hacia la organización). No expone datos de contacto privados ni identificadores internos de autor/destinatario.

**Query params opcionales:**

- `direccion`: `"recibidas"` (default), `"emitidas"`, `"todas"`.

**Respuesta 200:**

```json
[
  {
    "_id": "6acfd66a64d02459ba8dc6b1",
    "colaboracion": "6acfd66a64d02459ba8dc6a8",
    "evaluador": "persona",
    "puntaje": 4,
    "comentario": "Muy buena comunicación y apoyo durante el desarrollo.",
    "createdAt": "2026-10-31T20:30:00.000Z"
  }
]
```

**Errores:**

| Status | code          | Cuándo                            |
| ------ | ------------- | --------------------------------- |
| 404    | `ERR-NOT-305` | No existe un colectivo con ese id |

---

## Reportes

Cualquier persona, con o sin cuenta, puede reportar un problema de la plataforma desde el formulario «Reportar un problema» del pie del sitio. Los reportes quedan guardados con estado `nuevo` para que los revise el equipo administrativo.

### POST `/reportes`

Público, con límite de **5 pedidos cada 20 minutos por IP** (aparte del límite de `/estadisticas`). Si se pasa, responde `429` con `ERR-LIM-001`.

**Body:**

| Campo         | Tipo   | Obligatorio | Descripción                                                |
| ------------- | ------ | ----------- | ---------------------------------------------------------- |
| `tipo`        | string | Sí          | `error`, `sugerencia` u `otro`                             |
| `descripcion` | string | Sí          | Qué pasó (hasta 2000 caracteres)                           |
| `pantalla`    | string | No          | Dirección de la pantalla donde pasó (ej. `/org/proyectos`) |
| `correo`      | string | No          | Para avisarle a la persona cuando se resuelva              |

Los campos opcionales vacíos cuentan como que no vinieron. Cualquier otro campo (por ejemplo `estado`) se ignora.

**Respuesta 201:**

```json
{
  "id": "6b0…",
  "tipo": "error",
  "descripcion": "El botón Guardar no hace nada",
  "pantalla": "/org/proyectos/nuevo",
  "correo": null,
  "estado": "nuevo",
  "fecha": "2026-11-26T15:00:00.000Z"
}
```

**Errores 400:** `ERR-VAL-1501` tipo inválido, `ERR-VAL-1502` falta la descripción, `ERR-VAL-1503` descripción demasiado larga, `ERR-VAL-1504` correo inválido, `ERR-VAL-001` pantalla que no es texto.

La respuesta trae el header `Location: /admin/reportes/:id`.

> Las rutas `/admin/reportes` son del equipo administrativo y, como `/admin/denuncias`, todavía no están protegidas (falta la autenticación).

### GET `/admin/reportes`

Todos los reportes, del más nuevo al más viejo.

**Query params opcionales:** `estado` (`nuevo`, `en_revision` o `resuelto`). Vacío cuenta como que no vino.

**Respuesta 200:** array de reportes (cada uno con `_id`, `tipo`, `descripcion`, `pantalla`, `correo`, `estado` y `fecha`).

**Error 400:** `ERR-VAL-1505` estado inválido.

### GET `/admin/reportes/:id`

**Respuesta 200:** el reporte. **Error 404:** `ERR-NOT-1506` no existe (también si el id tiene formato inválido).

### PATCH `/admin/reportes/:id/estado`

Pasa el reporte a otro estado. Se puede volver a `nuevo` (por ejemplo, para reabrir uno resuelto).

**Body:** `{ "estado": "resuelto" }` (`nuevo`, `en_revision` o `resuelto`).

**Respuesta 200:** el reporte actualizado. **Errores:** `400` `ERR-VAL-1505` estado inválido, `404` `ERR-NOT-1506` no existe.

## Estadísticas

### GET `/estadisticas`

Resumen de colaboraciones, colectivos, proyectos (con sus postulaciones) y personas colaboradoras.

**Límite de uso:** 5 peticiones cada 20 minutos por IP. Se puede omitir enviando la API key en el header `x-api-key` (o en el query param `apiKey`) con el valor de `MI_API_KEY` del `.env`.

**Respuesta 200:**

```json
{
  "estadisticasColaboraciones": { "total": 12, "anonimas": 3, "publicas": 9 },
  "estadisticasColectivos": {
    "total": 8,
    "porUbicacion": [
      { "ubicacion": "caba", "cantidad": 5 },
      { "ubicacion": "cordoba", "cantidad": 3 }
    ]
  },
  "estadisticasProyectos": {
    "proyectos": { "total": 20, "activos": 14, "finalizados": 6 },
    "postulacionesPorProyecto": [
      {
        "proyecto": "Plataforma de Donaciones",
        "cantidadPostulaciones": 7,
        "cantidadPostulacionesAceptadas": 2,
        "cantidadPostulacionesPendientes": 4,
        "cantidadPostulacionesRechazadas": 1
      }
    ]
  },
  "estadisticasPersonasColaboradoras": {
    "total": 30,
    "bloqueanMensajes": 4,
    "promedioHabilidadesPorPersona": 2.4,
    "promedioPostulacionesPorPersona": 1.3
  }
}
```

- `postulacionesPorProyecto` solo incluye proyectos con al menos una postulación, de mayor a menor.
- `porUbicacion` va de mayor a menor cantidad.

**Respuesta 429:** se superó el límite. Ojo: este cuerpo **no** usa el formato de error estándar.

```json
{ "status": 429, "message": "Demasiadas peticiones desde esta Ip. Intente de nuevo mas tarde" }
```

---

## Enums de referencia

| Enum                       | Valores                                                                 |
| -------------------------- | ----------------------------------------------------------------------- |
| `TipoColectivo`            | `fundacion`, `ong`, `asociacion barrial`, `asamblea`                    |
| `TipoRedSocial`            | `instagram`, `linkedin`, `github`, `facebook`, `x`, `youtube`, `tiktok` |
| `Ubicacion`                | `argentina`, `caba` y las 23 provincias en minúsculas y sin tildes      |
| `TipoCompromiso`           | `total`, `semanal`, `mensual`                                           |
| `ModalidadColaboracion`    | `gratuita`, `incentivo_economico`, `contratacion_eventual`              |
| `TipoMedioDeContacto`      | `email`, `whatsapp`, `sms`                                              |
| `EstadoDenuncia`           | `pendiente`, `en_revision`, `resuelta`, `descartada`                    |
| `TipoEvaluador`            | `colectivo`, `persona`                                                  |
| `EstadoPostulacion`        | `pendiente`, `aceptada`, `rechazada`                                    |
| `DestinatarioNotificacion` | `persona`, `colectivo`                                                  |

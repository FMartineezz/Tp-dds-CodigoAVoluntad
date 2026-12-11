# Datos y comunicación con el backend

Toda la comunicación con el backend pasa por `src/api/`. Las pantallas no conocen las URLs ni los nombres de campos del backend: llaman funciones que devuelven objetos con la forma que usa la interfaz.

La referencia de la API del backend está en [`docs/DocumentacionAPI.md`](../../../docs/DocumentacionAPI.md), en la raíz del repo.

## Cliente HTTP

[`api/cliente.js`](../src/api/cliente.js) exporta `api`, la única instancia de Axios:

- `baseURL`: el valor de `VITE_API_URL`, que en desarrollo es `http://localhost:8000` y en producción `/api`.
- `timeout`: 10 segundos.
- Un interceptor de pedido: si hay sesión de Keycloak, llama a `keycloak.updateToken(30)`, que renueva el token si le quedan menos de 30 segundos, y agrega `Authorization: Bearer <token>`.

No hay interceptor de respuesta: un 401 o un 403 llegan a la pantalla como cualquier otro error.

También exporta `sinVacios(parametros)`, que quita de un objeto de parámetros los valores `''`, `null`, `undefined` y `false`. Se usa para armar los filtros de búsqueda sin mandar campos vacíos.

## Errores

[`api/errores.js`](../src/api/errores.js):

| Función | Devuelve |
|---|---|
| `mensajeDeError(error, generico?)` | Sin respuesta del servidor: "No pudimos conectarnos con el servidor. Revisá tu conexión.". Con respuesta: el `message` que mandó el backend, o el texto genérico "Algo salió mal. Probá de nuevo en un rato." |
| `esError(error, status)` | `true` si la respuesta tiene ese código HTTP |

El backend responde los errores con la forma `{ code, message }`, donde `code` es un código como `ERR-EST-507`. El front muestra el `message` tal cual y no traduce los códigos. Solo hay casos puntuales que miran el código o el status:

| Dónde | Caso | Qué hace |
|---|---|---|
| `DetalleProyecto` | `ERR-VAL-1007` | Agrega un enlace a "Revisar mis habilidades" |
| Pantallas de detalle | 404 | Muestran `NoEncontrado` |
| `obtenerContactosDeColaboradora` | 403 | Devuelve `null` en lugar de fallar |

## Adaptadores

Cada módulo tiene funciones que traducen entre el formato del backend y el de la interfaz. Las más usadas son:

| Adaptador | Módulo | Traducciones principales |
|---|---|---|
| `aProyectoDeLaVista(p, nombres)` | `proyectos.js` | `_id` → `id`. Calcula `estado` y `avance`. Junta las habilidades requeridas de todos los perfiles sin repetir. Traduce ids de habilidades a títulos. |
| `aColectivoDeLaVista(c)` | `colectivos.js` | `tipoDeColectivo` → `tipo` (texto con tildes). `ubicacion` → `ubicacionTexto`. `foto` se arma con `urlDeFotoSubida`. |
| `aColaboradoraDeLaVista(p, nombres)` | `organizacion.js` | `nombreFantasia` → `alias`. `presentacion` → `bio`. `pronombres` (lista) → texto con `/`. `bloquearMensajeInterno` → `mensajes` (invertido). La foto es la subida o, si no hay, el enlace externo. |
| `aPerfilDeLaVista(c, nombres)` | `colaboradora.js` | Igual que el anterior, y además separa LinkedIn de `redesSociales` y `git` → `github`. |

Funciones de cálculo exportadas por `proyectos.js`:

- `estadoDelProyecto(p)` devuelve `'cerrado'` si el proyecto está finalizado, si tiene la búsqueda cerrada o si venció su `fechaLimiteBusqueda`. En cualquier otro caso devuelve `'abierto'`.
- `avanceDelProyecto(p)` suma los porcentajes de los logros, con tope en 100.
- `textoDeTiempo(perfil)` devuelve "N h por semana" o "A convenir".

### Catálogo de habilidades

Muchas respuestas traen habilidades como ids y los formularios las mandan como códigos. [`api/habilidades.js`](../src/api/habilidades.js) pide `GET /habilidades` una sola vez por pestaña. Si ese pedido falla, la próxima llamada lo reintenta. Expone:

- `obtenerHabilidades()`: `[{ id, titulo, codigo, descripcion }]`.
- `nombresDeHabilidades()`: un `Map` de id a título.
- `titulos(ids, nombres)`: traduce una lista de ids. Si alguno no aparece en el catálogo, pone "Habilidad".

`organizacion.js` exporta además `codigosDeHabilidades()`, un `Map` de título a código, para el camino inverso.

## Módulos

### `proyectos.js`

| Función | Pedido | Notas |
|---|---|---|
| `obtenerProyectos({ pagina, limite, busqueda, estado, modalidad, habilidad })` | `GET /proyectos` | Los filtros se mandan con `sinVacios`. `estado` acepta `abierto`, `en_curso` o `finalizado`. |
| `obtenerProyecto(id)` | `GET /proyectos/:id` | |
| `obtenerProyectosDeColectivo(id, { pagina, limite, nombreColectivo })` | `GET /colectivos/:id/proyectos` | Si el backend no trae el colectivo, completa el nombre con `nombreColectivo` |
| `postularmeAPerfil(proyectoId, perfilId, { anonima })` | `POST /proyectos/:pid/perfiles/:perfilId/postulaciones` | |
| `obtenerOcupantesDelProyecto(id)` | `GET /proyectos/:id/colaboraciones` | Solo las activas, agrupadas por perfil. Las anónimas se muestran como "Contribución anónima". |

También exporta las constantes `COMPROMISOS` (total, semanal, mensual) y `MODALIDADES` (gratuita, incentivo económico, posible contratación).

### `colectivos.js`

| Función | Pedido |
|---|---|
| `obtenerColectivos({ pagina, limite })` | `GET /colectivos` |
| `obtenerColectivo(id)` | `GET /colectivos/:id` |
| `obtenerValoracionesDelColectivo(id)` | `GET /colectivo/:id/valoraciones` (con "colectivo" en singular, como lo define el backend) |
| `crearColectivo(datos)` | `POST /colectivos` |
| `darDeBajaColectivo(id)` | `DELETE /colectivos/:id` (baja lógica; la usan el colectivo y el admin) |

También exporta las constantes `TIPOS` y `UBICACIONES` (25 opciones: el país y sus 24 jurisdicciones), y la función `textoDeUbicacion(valor)`.

### `colaboradoras.js`

Solo el alta, que usa el registro. Para listar y buscar colaboradoras está `obtenerColaboradoras`, en `organizacion.js`.

| Función | Pedido |
|---|---|
| `crearColaboradora(datos)` | `POST /colaboradoras` |

### `colaboradora.js`

Lo que usa la colaboradora sobre su propia cuenta.

| Función | Pedido | Notas |
|---|---|---|
| `obtenerPerfil(id)` | `GET /colaboradoras/:id` | Con `aPerfilDeLaVista` |
| `guardarPerfil(id, perfil, { contactos })` | `PATCH /colaboradoras/:id` | Ver detalle abajo |
| `obtenerMisContactos(id)` | `GET /colaboradoras/:id/contactos` | Devuelve `[[nombre visible, valor]]`. El backend sabe quién pide por el token. |
| `obtenerPostulaciones(id)` | `GET /colaboradoras/:id/postulaciones` | |
| `obtenerMisColaboraciones(id)` | `GET /colaboradoras/:id/colaboraciones`, más `GET /personaColaboradora/:id/valoraciones?direccion=emitidas` | Descarta las de proyectos borrados. Marca cuáles ya valoró. |
| `darseDeBaja(idColaboracion)` | `DELETE /colaboraciones/:id` | |
| `valorarColectivo(idColaboracion, { puntaje, texto })` | `POST /valoraciones` | |
| `obtenerNotificaciones(id)` | `GET /colaboradoras/:id/notificaciones` | Agrega `cuando`, el tiempo transcurrido como texto |
| `obtenerProyectosAcordes(id, { pagina, limite })` | `GET /colaboradoras/:id/proyectos-acordes` | |
| `obtenerPanel(id)` | Perfil, postulaciones, colaboraciones, mensajes y acordes en paralelo | Devuelve `{ nombre, pendientes, proyectosActivos, mensajes, sugeridos }` |

Al guardar el perfil, `guardarPerfil` hace estas transformaciones antes de enviar:

- Pronombres de texto a lista.
- Títulos de habilidades a códigos.
- LinkedIn de vuelta dentro de `redesSociales`.
- Campos de enlace vacíos a `null`.
- `mensajes` a `bloquearMensajeInterno`, invertido.
- Si recibe `contactos`, los manda como `[{ tipo, valor }]`: el correo sin espacios y los teléfonos solo con dígitos. El backend reemplaza todos los contactos guardados por esa lista.

También exporta `NOMBRES_DE_CONTACTO` (`email` → "Correo", `whatsapp` → "WhatsApp", `sms` → "SMS") (el "hace cuánto" de las notificaciones sale de `textoDeCuando`, en `mensajes.js`).

### `organizacion.js`

Lo que usa la organización sobre su colectivo, sus proyectos y las colaboradoras.

**Colectivo**

| Función | Pedido |
|---|---|
| `obtenerMiColectivo(id)` | `GET /colectivos/:id` |
| `actualizarColectivo(id, cambios)` | `PATCH /colectivos/:id` con `{ nombre, descripcion, tipoDeColectivo, ubicacion, redesSociales }` |
| `obtenerNotificacionesDelColectivo(id)` | `GET /colectivos/:id/notificaciones` |

**Proyectos, perfiles y logros**

| Función | Pedido |
|---|---|
| `obtenerTodosLosProyectosDelColectivo(id)` | `GET /colectivos/:id/proyectos` con `obtenerProyectosDeColectivo`, de a 100 y pidiendo páginas hasta tener todas |
| `crearProyecto(proyecto)` | `POST /proyectos` |
| `actualizarProyecto(id, cambios)` | `PATCH /proyectos/:id`. El backend solo acepta `finalizado`, `fechaCierre` y `urlDonaciones`. |
| `agregarPerfil`, `actualizarPerfil`, `eliminarPerfil` | `POST`, `PATCH`, `DELETE` en `/proyectos/:pid/perfiles[/:perfilId]` |
| `agregarLogro`, `actualizarLogro`, `eliminarLogro` | `POST`, `PATCH`, `DELETE` en `/proyectos/:pid/logros[/:logroId]` |

**Postulaciones y equipo**

| Función | Pedido |
|---|---|
| `obtenerPostulacionesDelColectivo(id, estado?)` | `GET /colectivos/:id/postulaciones` |
| `resolverPostulacion(id, estado)` | `PATCH /postulaciones/:id` con `{ estado: 'aceptada' \| 'rechazada' }` |
| `obtenerEquipoDelProyecto(id)` | `GET /proyectos/:id/colaboraciones` (solo las activas) |
| `darDeBajaColaboracion(id)` | `DELETE /colaboraciones/:id` |
| `valorarColaboracion(id, { puntaje, texto })` | `POST /valoraciones` |
| `colaboracionesYaValoradas(colectivoId)` | `GET /colectivo/:id/valoraciones?direccion=emitidas`. Devuelve un `Set` de ids. |

**Colaboradoras**

| Función | Pedido |
|---|---|
| `obtenerColaboradoras({ pagina, limite, busqueda, habilidad, aceptaMensajes })` | `GET /colaboradoras` |
| `obtenerColaboradorasAcordes(proyectoId, perfilId, { pagina, limite })` | `GET /proyectos/:pid/perfiles/:perfilId/colaboradoras-acordes` |
| `obtenerColaboradora(id)` | `GET /colaboradoras/:id` |
| `obtenerContactosDeColaboradora(personaId)` | `GET /colaboradoras/:id/contactos`. El backend sabe quién pide por el token y responde 403 si el colectivo no trabaja con la persona; en ese caso devuelve `null`. |
| `obtenerValoracionesDeColaboradora(id)` | `GET /personaColaboradora/:id/valoraciones` |

Exporta `REDES_SOCIALES` como lista de `{ valor, texto }` para los selectores. Los tipos de colectivo y las ubicaciones salen de `TIPOS` y `UBICACIONES`, en `colectivos.js`.

### `mensajes.js`

El backend guarda mensajes sueltos. Cada mensaje tiene colectivo, persona, proyecto, emisor, texto, fecha y si fue leído. El front arma las conversaciones así:

1. Pide los mensajes y las postulaciones de la cuenta:
   - organización: `GET /colectivos/:id/mensajes` y `GET /colectivos/:id/postulaciones`;
   - colaboradora: `GET /colaboradoras/:id/mensajes` y `GET /colaboradoras/:id/postulaciones`.
2. Ordena los mensajes por fecha y los agrupa por la clave colectivo-persona-proyecto (`claveDeConversacion`).
3. Para cada conversación calcula:
   - con quién es: para la organización, el nombre o alias de la persona; para la colaboradora, el nombre del colectivo;
   - la foto de la otra parte;
   - cuántos mensajes nuevos tiene;
   - si está bloqueada (solo para la organización: la persona no acepta mensajes);
   - la relación: si hubo postulación a ese proyecto, "Se postuló" o "Me postulé"; si no, "La contacté" o "Me contactaron".
4. Devuelve las conversaciones de la más reciente a la más vieja.

| Función | Pedido |
|---|---|
| `obtenerConversaciones(rol, idCuenta)` | Los dos pedidos de arriba |
| `enviarMensaje(chat, texto)` | `POST /mensajes` |
| `marcarComoLeida(chat)` | `PATCH /mensajes` con `leido: true` |
| `obtenerCantidadNoLeidos(rol, idCuenta)` | Los mensajes de la cuenta. Cuenta los de la otra parte que no están leídos. |

Exporta también `RELACIONES` (las opciones de filtro de cada rol), `textoDeCuando(fecha)` y `claveDeConversacion(...)`.

### `denuncias.js`

| Función | Pedido |
|---|---|
| `denunciarColaboracion(colaboracionId, descripcion)` | `POST /colaboraciones/:id/denuncia` |
| `obtenerColaboracionesDePersona(personaId)` | `GET /colaboradoras/:id/colaboraciones`. Indica si cada una ya fue denunciada. |

### `admin.js`

| Función | Pedido |
|---|---|
| `obtenerDenuncias({ estado, colectivoId })` | `GET /admin/denuncias` |
| `obtenerDenuncia(id)` | `GET /admin/denuncias/:id` |
| `cambiarEstadoDenuncia(id, estado)` | `PATCH /admin/denuncias/:id/estado` |
| `obtenerReportes(estado)` | `GET /admin/reportes` |
| `cambiarEstadoReporte(id, estado)` | `PATCH /admin/reportes/:id/estado` |
| `obtenerColectivosDadosDeBaja()` | `GET /admin/colectivos/bajas` |
| `eliminarColaboradora(id)` | `DELETE /colaboradoras/:id` |

Constantes exportadas:

- `ESTADOS_DE_DENUNCIA`: pendiente, en revisión, resuelta, descartada.
- `ESTADOS_DE_REPORTE`: nuevo, en revisión, resuelto.

También exporta `fechaCorta(fecha)`, que formatea en `es-AR`.

### `reportes.js`

| Función | Pedido |
|---|---|
| `enviarReporte({ tipo, descripcion, pantalla, correo })` | `POST /reportes` (público, no requiere sesión) |

`TIPOS_DE_REPORTE`: error, sugerencia, otro.

### `estadisticas.js`

| Función | Pedido |
|---|---|
| `obtenerEstadisticas()` | `GET /estadisticas` con el header `x-api-key` |

El backend limita este endpoint a 5 pedidos cada 20 minutos por IP. Hay dos medidas para no gastar ese cupo:

- La respuesta se guarda en una variable del módulo y se reutiliza durante toda la sesión de la pestaña. Si el pedido falla, se descarta.
- Se manda la API key `VITE_API_APIKEY`, que tiene que coincidir con `MI_API_KEY` del backend y lo saltea del límite. Esa clave queda visible en el JavaScript que baja el navegador, así que no es un secreto.

El adaptador devuelve las cifras totales (`proyectos`, `activos`, `finalizados`, `colectivos`, `colaboradoras`, `colaboraciones`), los datos de los dos gráficos del inicio (`colectivosPorUbicacion` y `postulacionesPorProyecto`) y la respuesta original en `crudo`, que se muestra en la pantalla de la API.

### `preferencias.js`

| Función | Pedido |
|---|---|
| `obtenerPreferenciasAccesibilidad()` | `GET /preferencias/accesibilidad` |
| `guardarPreferenciasAccesibilidad(opciones)` | `PUT /preferencias/accesibilidad` con `{ opciones }` |

Ver [ACCESIBILIDAD.md](ACCESIBILIDAD.md).

### `fotos.js`

Ver [Fotos de perfil](#fotos-de-perfil).

### `keycloack.js`

Ver [SESION.md](SESION.md).

## Hooks

Todos se exportan desde [`hooks/index.js`](../src/hooks/index.js).

| Hook | Firma y retorno | Uso |
|---|---|---|
| `usePedido` | `usePedido(pedir, dependencias)` → `{ cargando, datos, error }` | Ejecuta la función cuando cambian las dependencias. Si llega una respuesta de un pedido anterior, la descarta. Lo usan casi todas las pantallas. |
| `useDemorado` | `useDemorado(valor, ms = 300)` → valor | Devuelve el valor recién cuando dejó de cambiar durante `ms`. Se usa en los buscadores. |
| `useDisclosure` | `useDisclosure()` → `{ open, setOpen, ref }` | Panel desplegable que se cierra con Escape o con un clic afuera. Lo usan `Campana`, `MenuUsuario` y `ToggleAccesibilidad`. |
| `useNotificaciones` | `useNotificaciones()` → `{ cargando, notificaciones }` | Pide las notificaciones según el rol de la sesión. Sin sesión, o si falla, devuelve una lista vacía. |
| `usePreferenciasDeLaCuenta` | `usePreferenciasDeLaCuenta()` | Al iniciar sesión, trae las mejoras de accesibilidad guardadas en la cuenta y las aplica |
| `useConteo` | `useConteo(final)` → número | Anima un número de 0 a `final` en un segundo. Respeta la reducción de movimiento. Lo usa `Stat`. |
| `useFichaPegajosa` | `useFichaPegajosa()` → `ref` | Calcula `--ficha-top` para que una columna fija termine alineada con la otra. Lo usa `DetalleProyecto`. |
| `useLoading` | `useLoading(ms = 550)` → booleano | Espera simulada del prototipo. Ninguna pantalla lo usa. |

## Utilidades

| Archivo | Función | Uso |
|---|---|---|
| `utilidades/cx.js` | `cx(...clases)` | Une clases CSS e ignora las vacías |
| `utilidades/sinAnimaciones.js` | `sinAnimaciones()` | `true` si el sistema pide reducir el movimiento o si está activa la mejora "Reducir animaciones" |
| `utilidades/llevarAlPrimerError.js` | `llevarAlPrimerError(formulario)` | Desplaza la página hasta el primer campo inválido o aviso de error y le da el foco |
| `utilidades/linkedin.js` | `leerExportDeLinkedin(archivo)` | Lee un `.zip` o `.csv` exportado de LinkedIn y devuelve `{ nombre, apellido, bio, github, mail, habilidades }` |

`leerExportDeLinkedin` busca tres archivos dentro del export:

- `Profile.csv`: nombre, apellido, resumen, y un enlace a GitHub o GitLab dentro de los sitios web.
- `Email Addresses.csv`: el correo principal.
- `Skills.csv`: las habilidades.

Si no encuentra ningún dato, lanza un error.

## Datos fijos

[`datos/datos.js`](../src/datos/datos.js) tiene textos de la interfaz que no vienen del backend:

- `FAQ`: preguntas frecuentes, usadas en `/como-funciona`.
- `MOTIVOS_DENUNCIA`: opciones del diálogo de denuncia.

Los textos fijos que usa una sola pantalla están en esa misma pantalla, por ejemplo los pasos de `Inicio.js` o las cláusulas de `Info.js`.

## Fotos de perfil

Los colectivos y las colaboradoras pueden tener una foto subida, guardada por el backend.

**Subida** ([`organismos/SubirFoto`](../src/organismos/SubirFoto/SubirFoto.js) y [`api/fotos.js`](../src/api/fotos.js))

1. La persona elige un archivo. El selector solo filtra por `image/*`.
2. El front sube el archivo en ese momento, sin esperar a que se guarde el formulario: `PUT /{colectivos|colaboradoras}/:id/foto`, con los bytes originales como cuerpo y `Content-Type` igual al tipo del archivo.
3. El backend acepta JPG, PNG o WebP de hasta 10 MB. Responde 413 (`ERR-VAL-1602`) si el archivo es más grande y 400 (`ERR-VAL-1601`) si el tipo no es válido.
4. El backend recorta la imagen a 256×256, la convierte a JPG con sharp (unos 15 a 20 KB), la guarda en MongoDB y responde `{ fotoSubida: <fecha> }`.
5. "Quitar" hace `DELETE` sobre la misma ruta.

El front no recorta ni comprime la imagen: todo ese trabajo lo hace el backend.

**Visualización**

- Las entidades traen el campo `fotoSubida`, con la fecha de la última subida.
- `urlDeFotoSubida(recurso, id, fotoSubida)` arma `${VITE_API_URL}/{recurso}/{id}/foto?v=<timestamp>`. El parámetro `v` cambia con cada subida, así que el navegador no muestra una versión vieja guardada en caché. Si no hay `fotoSubida`, devuelve `null`.
- El `GET` de la foto es público.
- `Avatar` muestra la foto con `loading="lazy"`. Si no hay foto, muestra las iniciales.
- Las colaboradoras pueden poner, en lugar de subir una foto, un enlace a una foto externa (campo `foto`). Cuando no hay foto subida, se muestra ese enlace.

**Cuentas de demo**: las fotos de las cuentas que crea el seed están en `packages/backend/seeds/fotos/`. El seed las comprime con la misma función que una subida y las guarda en la base, así que el front las muestra igual que cualquier otra foto subida. El front no incluye imágenes de cuentas.

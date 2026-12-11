# Sesión, roles y protección de rutas

El inicio de sesión lo resuelve Keycloak. El front nunca ve contraseñas: redirige a la pantalla de login de Keycloak y recibe un token. Con ese token, el backend sabe quién es la persona y qué rol tiene en la plataforma.

## Piezas

| Archivo | Responsabilidad |
|---|---|
| [`api/keycloack.js`](../src/api/keycloack.js) | Crea la instancia de `keycloak-js` |
| [`contexto/Auth.js`](../src/contexto/Auth.js) | `AuthProvider`, `useAuth`, `Privada` y `normalizarRol` |
| [`api/cliente.js`](../src/api/cliente.js) | Agrega el token a cada pedido y lo renueva cuando está por vencer |
| [`paginas/acceso/Ingresar.js`](../src/paginas/acceso/Ingresar.js) | Redirige al login de Keycloak |
| [`paginas/acceso/ComprobarPerfil.js`](../src/paginas/acceso/ComprobarPerfil.js) | Después del login, decide a qué pantalla ir |

La configuración de Keycloak que se usa al levantarlo está en `deploy/keycloak/realm-CodigoAVoluntad.json`, en la raíz del repo, junto con el tema visual de la pantalla de login (`deploy/keycloak/themes/cav`).

## Configuración del cliente

`api/keycloack.js` crea el cliente con:

| Parámetro | Variable | Valor por defecto |
|---|---|---|
| `url` | `VITE_KEYCLOAK_URL` | `http://localhost:8080` en desarrollo; en producción, `https://<dominio>/auth` |
| `realm` | `VITE_KEYCLOAK_REALM` | `CodigoAVoluntad` |
| `clientId` | `VITE_KEYCLOAK_CLIENT_ID` | `mi-frontend` |

`mi-frontend` es un cliente público (sin secreto) que usa el flujo estándar. Sus URLs de redirección permitidas son `http://localhost:5173/*` y el dominio de producción.

## Inicialización

Al montar la aplicación, `AuthProvider` llama una sola vez a:

```js
keycloak.init({ onLoad: 'check-sso', pkceMethod: 'S256', checkLoginIframe: false })
```

- `check-sso` revisa si ya hay una sesión abierta en Keycloak sin obligar a iniciar sesión. Así las pantallas públicas se pueden ver sin cuenta.
- `pkceMethod: 'S256'` usa PKCE, que es lo recomendado para clientes públicos.
- Mientras tanto `AuthProvider` muestra lo que recibe en `cargando`: en `App.js` es `EsqueletoDeLaApp` (la barra de arriba con el logo y el esqueleto de una pantalla), así la carga se ve igual que en el resto del sitio.

Si hay sesión, `AuthProvider` carga el estado del perfil:

1. Si el token trae el rol `admin` entre los roles del realm (`realm_access.roles`), la sesión queda con rol `adm` y no se consulta nada más.
2. Si no, pide `GET /auth/estado` al backend con el token. El backend busca una colaboradora o un colectivo asociado al usuario de Keycloak y responde con:

   | Caso | Respuesta |
   |---|---|
   | Es una colaboradora | `{ perfilCompletado: true, rol: 'col', datos }`; `datos` es la colaboradora con sus postulaciones y mensajes |
   | Es un colectivo | `{ perfilCompletado: true, rol: 'org', datos }`; `datos` es el colectivo |
   | Tiene el rol `admin` | `{ perfilCompletado: true, rol: 'adm' }` |
   | No tiene perfil en la plataforma | `{ perfilCompletado: false }` |

La sesión no se guarda en `localStorage`: en cada carga de página se reconstruye a partir de la sesión de Keycloak y de `/auth/estado`.

## Lo que expone `useAuth()`

| Valor | Descripción |
|---|---|
| `rol` | `null` (sin sesión o sin perfil), `'col'`, `'org'` o `'adm'` |
| `id` | `_id` de la colaboradora o del colectivo en el backend (`usuario._id`) |
| `usuario` | Los `datos` que devolvió `/auth/estado` |
| `authenticated` | Si hay sesión de Keycloak |
| `perfilCompletado` | Si la cuenta de Keycloak ya tiene un perfil en la plataforma |
| `errorDePerfil` | Si el último pedido a `/auth/estado` falló |
| `token` | El token de acceso vigente |
| `keycloak` | La instancia de `keycloak-js` |
| `entrar(volver?)` | Inicia sesión: redirige a Keycloak con vuelta a `/comprobar-perfil?volver=…`. La usa `Ingresar`. |
| `salir()` | Limpia el estado y cierra la sesión en Keycloak, con vuelta al inicio |
| `recargarPerfil()` | Vuelve a pedir `/auth/estado` |

`normalizarRol(valor)` acepta `'col'`, `'org'` y `'adm'`, convierte `'admin'` en `'adm'` y devuelve `null` para cualquier otro valor.

## Roles

| Rol en el front | Quién es | Cómo se obtiene |
|---|---|---|
| `col` | Colaboradora | Tiene una colaboradora asociada en el backend |
| `org` | Organización (colectivo) | Tiene un colectivo asociado en el backend |
| `adm` | Equipo administrativo | Tiene el rol de realm `admin` en Keycloak |

Las cuentas de prueba se crean con `npm run seed:cuentas` desde `packages/backend` (ver el README de la raíz): `admin.prueba`, `colectivo.prueba` y `colaboradora.prueba`, con contraseña `prueba1234`. El script crea el rol de realm `admin` si no existe y se lo asigna a `admin.prueba`.

## Recorrido de inicio de sesión

```
/ingresar?volver=… ──▶ login de Keycloak ──▶ AuthProvider (GET /auth/estado) ──▶ /comprobar-perfil
                                                                               ├─ sin perfil      → /registro
                                                                               ├─ con ?volver=    → esa ruta
                                                                               ├─ rol col         → /panel
                                                                               ├─ rol org         → /org
                                                                               ├─ rol adm         → /admin
                                                                               └─ otro            → /sin-permiso
```

Al volver de Keycloak la página se carga de nuevo, así que `AuthProvider` ya pidió `/auth/estado` antes de que se dibuje `ComprobarPerfil`. Por eso `ComprobarPerfil` no hace ningún pedido: solo lee el contexto y redirige. Si ese pedido falló (`errorDePerfil`), muestra un aviso con "Reintentar", que llama a `recargarPerfil()`.

`?volver=` solo se acepta si es una ruta del propio sitio (empieza con `/` y no con `//`). Si la ruta es de otro rol, `Privada` la manda a `/sin-permiso`.

En todo el recorrido se ve el mismo esqueleto de carga: primero `EsqueletoDeLaApp` mientras arranca la sesión y después `PageSkeleton` en `Ingresar` mientras redirige.

Para una cuenta nueva, el recorrido es:

1. La persona crea su usuario en la pantalla de Keycloak, que tiene el registro habilitado.
2. `/comprobar-perfil` la manda a `/registro` porque todavía no tiene perfil.
3. Elige colaboradora u organización y completa el formulario.
4. El backend crea el perfil y lo asocia al usuario del token.
5. El formulario llama a `recargarPerfil()`, que vuelve a pedir `/auth/estado`. Con eso el contexto ya tiene el rol y el perfil nuevos, y el formulario navega al panel (`/panel` o `/org`) sin volver a pasar por Keycloak.

El realm también declara GitHub y Google como proveedores de identidad, que aparecen como opciones en la pantalla de login de Keycloak.

## Protección de rutas

`<Privada rol="…">` envuelve cada ruta privada en `App.js` y revisa, en este orden:

| Condición | Resultado |
|---|---|
| No hay sesión de Keycloak | Redirige a `/ingresar?volver=<ruta pedida>` |
| Hay sesión pero no perfil | Redirige a `/registro` |
| El rol de la sesión no es el pedido | Redirige a `/sin-permiso` |
| Todo en orden | Muestra la pantalla |

Esta protección es solo de interfaz. La que vale es la del backend, que valida el token y el rol en cada endpoint.

## El token en los pedidos

- **Axios.** Todos los pedidos de `src/api/` pasan por el interceptor de `cliente.js`. Antes de cada pedido renueva el token si le quedan menos de 30 segundos y lo manda como `Authorization: Bearer`.
- **`fetch`.** El pedido a `/auth/estado` de `Auth.js` usa `fetch` y agrega el mismo header a mano.

Según la configuración del realm, el token de acceso dura 5 minutos, la sesión se cierra después de 30 minutos sin actividad y dura como máximo 10 horas.

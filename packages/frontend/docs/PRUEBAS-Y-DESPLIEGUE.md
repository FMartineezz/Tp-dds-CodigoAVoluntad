# Pruebas, configuración y despliegue

## Comandos

Desde la raíz del repo:

| Comando | Qué hace |
|---|---|
| `npm run start:frontend` | Servidor de desarrollo de Vite en `http://localhost:5173` |
| `npm run start:dev` | Backend y frontend juntos |
| `npm run test:frontend` | Corre los tests una vez (`vitest run`) |
| `npm run build:frontend` | Compila a `packages/frontend/dist` |
| `npm run lint` | ESLint sobre todo el repo |
| `npm run format` / `format:check` | Prettier |

Desde `packages/frontend` funcionan también `npm run dev`, `npm run build`, `npm run preview` (sirve lo compilado) y `npm test`.

En desarrollo el front necesita dos cosas:

- El backend levantado en la dirección de `VITE_API_URL`.
- Keycloak en `http://localhost:8080`, con `docker compose -f docker-compose.local.yml up`.

Las instrucciones completas están en el README de la raíz.

## Variables de entorno

Se definen en `packages/frontend/.env.local`, que se crea copiando `.env.example`. Vite solo expone al código las variables que empiezan con `VITE_`, y las reemplaza por su valor al compilar. Por eso cambiarlas en producción requiere volver a compilar.

| Variable | Uso | Desarrollo | Producción |
|---|---|---|---|
| `VITE_API_URL` | Dirección del backend | `http://localhost:8000` | `/api` |
| `VITE_KEYCLOAK_URL` | Servidor de Keycloak | Sin definir: usa `http://localhost:8080` | `https://<dominio>/auth` |
| `VITE_KEYCLOAK_REALM` | Realm | Sin definir: usa `CodigoAVoluntad` | `CodigoAVoluntad` |
| `VITE_KEYCLOAK_CLIENT_ID` | Cliente | Sin definir: usa `mi-frontend` | `mi-frontend` |
| `VITE_HCAPTCHA_SITEKEY` | Clave pública de hCaptcha | `10000000-ffff-ffff-ffff-000000000001` (la de pruebas de hCaptcha, que siempre valida) | `HCAPTCHA_SITEKEY` del `.env` del servidor |
| `VITE_API_APIKEY` | API key de `/estadisticas`, igual a `MI_API_KEY` del backend | Opcional | `MI_API_KEY` del `.env` del servidor |

Las tres variables de Keycloak aparecen comentadas en `.env.example`, porque los valores por defecto sirven para desarrollo.

## Tests

Herramientas: Vitest 2, jsdom y Testing Library. La configuración está en el bloque `test` de `vite.config.js`:

- `environment: 'jsdom'`.
- `globals: true`.
- `css: false`: los tests no cargan CSS. Los que necesitan revisar reglas leen los archivos como texto.
- `setupFiles: './src/setupTests.js'`, que:
  - carga los comparadores de `@testing-library/jest-dom`;
  - agrega versiones mínimas de `HTMLDialogElement.showModal()` y `close()`, que jsdom no implementa y `ConfirmDialog` necesita.

Hay 24 tests en 3 archivos, y todos pasan.

### `atomos/atomos.test.js` (5 tests)

Pruebas unitarias del sistema de diseño:

- `Button` con `loading` tiene `aria-busy` y no dispara `onClick`.
- `Button` normal dispara `onClick` y es `type="button"`.
- `Field` une etiqueta, ayuda y error, y marca `aria-invalid`.
- `StatusBadge` muestra texto, no solo color.
- `Alert` usa `role="alert"` para errores y `role="status"` para el resto.

### `estilos/accesibilidad.test.js` (16 tests)

Pruebas del sistema de mejoras de accesibilidad. Simula `useAuth` y `api/preferencias.js`, y lee `index.html` y `accesibilidad.css` como texto.

Para el botón de accesibilidad y la pantalla:

- `index.html` aplica las mejoras guardadas antes de dibujar.
- Cada bloque de `accesibilidad.css` depende de su mejora.
- "Reducir animaciones" también afecta a las animaciones hechas con JavaScript.
- Se empieza sin mejoras activas.
- "Seleccionar todas" funciona, incluido su estado indeterminado.
- La elección persiste en `localStorage`, y un valor dañado no rompe la página.
- El botón y la pantalla comparten el estado.
- Escape y el clic afuera cierran el menú y devuelven el foco.
- Los componentes exponen los atributos de los que depende el CSS.

Para la pantalla `/accesibilidad` con sesión:

- Guardar se habilita solo cuando hay cambios.
- Los cambios se aplican recién al guardar y se mandan a la cuenta.
- Si el backend falla, se avisa y no se aplica nada.
- Al iniciar sesión se aplican las preferencias de la cuenta.

### `paginas/organizacion/PostulacionesOrg.test.js` (3 tests de integración)

Renderiza la pantalla real de postulaciones de un proyecto, con los adaptadores reales de `api/`, el `AuthProvider` real y un `MemoryRouter`. Lo único simulado es:

- `api/cliente.js`: la instancia de Axios, que responde según la URL y falla si recibe un pedido no previsto.
- `api/keycloack.js`: una sesión iniciada con un token de prueba.
- `fetch`, para el `GET /auth/estado`.

Casos:

1. **Aceptar una postulación.** Manda `PATCH /postulaciones/:id` con `{ estado: 'aceptada' }`, muestra el aviso de éxito y actualiza los contadores de las pestañas.
2. **Cupo lleno.** El backend responde 409 con `ERR-EST-507`: se muestra su mensaje y la postulación sigue pendiente.
3. **Rechazar.** Pide confirmación antes de llamar al backend y después manda `{ estado: 'rechazada' }`.

## Build

`vite build` genera `dist/` con:

- `index.html`.
- `assets/index-<hash>.js`: todo el código de la aplicación (unos 690 KB, 216 KB comprimido con gzip).
- `assets/keycloak-dpop-<hash>.js`: un fragmento aparte de `keycloak-js`.
- `assets/index-<hash>.css`: los estilos (91 KB, 15 KB con gzip).
- Las fuentes en `woff2` y `woff`, en varios subconjuntos de caracteres.

Como no hay carga diferida de pantallas, Vite avisa que el bundle principal supera los 500 KB.

`dist/` está en `.gitignore`: se genera en cada build y no se edita a mano.

Detalles de `vite.config.js` que afectan al build:

- `base: '/'`: las rutas a los archivos son absolutas. Con `BrowserRouter`, una base relativa haría que al recargar `/proyectos/123` el navegador buscara los archivos en `/proyectos/assets/…` y la página quedara en blanco.
- Los nombres de clase de CSS Modules no llevan hash (ver [ARQUITECTURA.md](ARQUITECTURA.md#css-modules)).

## Producción

El front no tiene un contenedor propio: lo compila y lo sirve el contenedor de nginx, que también es el único expuesto a internet.

### Imagen (`deploy/nginx/Dockerfile`)

Se construye en dos etapas:

1. **`node:20-alpine`**: instala las dependencias del workspace del front con `npm ci`, recibe las variables `VITE_*` como argumentos de build y corre `npm run build`.
2. **`nginx:alpine`**: copia `dist/` a `/usr/share/nginx/html`, junto con la plantilla de configuración y el script de arranque.

`docker-compose.yml` le pasa estos argumentos de build:

```yaml
VITE_API_URL: /api
VITE_HCAPTCHA_SITEKEY: ${HCAPTCHA_SITEKEY}
VITE_API_APIKEY: ${MI_API_KEY}
VITE_KEYCLOAK_URL: https://${DOMAIN}/auth
VITE_KEYCLOAK_REALM: CodigoAVoluntad
VITE_KEYCLOAK_CLIENT_ID: mi-frontend
```

### Configuración de nginx (`deploy/nginx/site.conf.template`)

| Ubicación | Comportamiento |
|---|---|
| Puerto 80 | Responde el desafío de Let's Encrypt y redirige todo lo demás a HTTPS |
| `/api/` | Proxy a `backend:3000`, quitando el prefijo `/api`. Al estar en el mismo dominio que el front, no hace falta CORS. |
| `/auth/` | Proxy a `keycloak:8080`, conservando el prefijo |
| `/assets/` | Caché de un año con `immutable`, porque los nombres llevan hash y cambian con cada build |
| `/` | `try_files $uri $uri/ /index.html`, para que cualquier ruta de la aplicación cargue `index.html` y la resuelva React Router. Se sirve con `Cache-Control: no-cache`, así un deploy nuevo se ve al recargar. |

También:

- HTTP/2 y TLS 1.2/1.3.
- HSTS y `X-Content-Type-Options: nosniff`.
- `client_max_body_size 10m`, que coincide con el tamaño máximo de foto que acepta el backend.

`deploy/nginx/start.sh` completa el dominio en la plantilla al arrancar y recarga nginx cada 6 horas para tomar los certificados renovados.

## Lint

`eslint.config.mjs` aplica a `packages/frontend/src/**` la configuración recomendada de `eslint-plugin-react`, con la versión de React detectada automáticamente.

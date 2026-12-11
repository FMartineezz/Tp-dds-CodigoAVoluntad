# Frontend · Código a Voluntad

La interfaz web de la plataforma: React 19, Vite, Axios y Keycloak. Tiene 41 rutas, entre públicas y privadas, para colaboradoras, organizaciones y el equipo de administración.

Estética: "serigrafía de barrio" (papel crema, tintas planas, títulos condensados, esquinas redondeadas, sombra de impresión).
Todos los datos vienen del backend (`src/api/`) y el inicio de sesión lo resuelve Keycloak.

La documentación técnica completa está en [`docs/`](docs/README.md).

## Cómo verlo

Necesita el backend y Keycloak levantados (ver el README de la raíz). Desde la raíz del repo:

```bash
npm install
cp packages/frontend/.env.example packages/frontend/.env.local   # VITE_API_URL=http://localhost:8000
npm run start:frontend    # http://localhost:5173
npm run test:frontend     # tests (átomos, accesibilidad e integración de PostulacionesOrg)
```

Para entrar con sesión (en `/ingresar`) hay tres cuentas de prueba en Keycloak, que se crean con `npm run seed:cuentas` desde `packages/backend`. Las tres usan la contraseña `prueba1234`:

| Rol | Usuario |
|---|---|
| Colaboradora | `colaboradora.prueba` |
| Organización | `colectivo.prueba` |
| Administración | `admin.prueba` |

## Mapa de carpetas (de lo más chico a lo más grande)

```
src/
├─ estilos/       ← todo el aspecto: paleta (hex), roles de color, títulos h1–h6, espaciado, accesibilidad
├─ atomos/        ← piezas mínimas: Button, Field, Tag, Heading, Icon…
├─ moleculas/     ← combinan átomos: Ticket, Alert, Tabs, TagPicker, ConfirmDialog…
├─ organismos/    ← bloques completos: Navbar, Footer, ProyectoCard, diálogos, SubirFoto…
├─ plantillas/    ← estructura de página: LayoutPrincipal, menus.js, disposicion.module.css
├─ paginas/       ← las pantallas, por área (publico, acceso, colaboradora, organizacion, admin, compartidas, sistema)
├─ api/           ← cliente HTTP (Axios), Keycloak y adaptadores: lo único que conoce los nombres del backend
├─ hooks/         ← lógica reutilizable (usePedido, useDemorado, useDisclosure, useNotificaciones…)
├─ contexto/      ← sesión (Auth) y mejoras de accesibilidad
├─ datos/         ← textos fijos (preguntas frecuentes, motivos de denuncia)
├─ utilidades/    ← funciones chicas (cx, sinAnimaciones, llevarAlPrimerError, linkedin)
├─ App.js         ← proveedores y tabla de rutas
└─ main.js        ← entrada (fuentes + estilos + render)
```

**Regla de dependencias**: cada nivel solo usa los anteriores (estilos → átomos → moléculas → organismos → plantillas → páginas).
Un átomo no conoce a las moléculas y una página puede usar todo. Así, un cambio en un átomo solo afecta a lo que lo usa.

Cada carpeta tiene un `LEEME.md` corto, y cada pantalla empieza con un comentario que indica su ruta, quién la ve,
de qué endpoints salen sus datos y qué queda pendiente.

## Dónde está cada cosa

| Querés cambiar… | Editá | Más detalle |
|---|---|---|
| Un color de todo el sitio | `src/estilos/paleta.css` (único lugar con hex) | [SISTEMA-DE-DISENO.md](docs/SISTEMA-DE-DISENO.md) |
| El tamaño o aspecto de h1–h6 | `src/estilos/titulos.css` | [SISTEMA-DE-DISENO.md](docs/SISTEMA-DE-DISENO.md) |
| Qué ítems tiene el menú de cada rol | `src/plantillas/menus.js` | [PANTALLAS.md](docs/PANTALLAS.md#menús) |
| Agregar o proteger una ruta | `src/App.js` | [PANTALLAS.md](docs/PANTALLAS.md) |
| Cómo se pide o se adapta un dato | `src/api/<recurso>.js` | [DATOS-Y-API.md](docs/DATOS-Y-API.md) |
| Sesión y roles | `src/contexto/Auth.js`, `src/api/keycloack.js` | [SESION.md](docs/SESION.md) |
| Mejoras de accesibilidad | `src/contexto/Accesibilidad.js`, `src/estilos/accesibilidad.css` | [ACCESIBILIDAD.md](docs/ACCESIBILIDAD.md) |

## Cómo habla con el backend

- `src/api/cliente.js` es la única instancia de Axios (URL base de `VITE_API_URL`, timeout de 10 s). Antes de cada pedido renueva el token de Keycloak si está por vencer y lo agrega como `Authorization: Bearer`.
- Cada `src/api/*.js` pide algo al backend y lo **adapta** a lo que muestra la pantalla. Si el backend cambia un nombre, se arregla solo ahí.
- Las pantallas piden datos con `usePedido` (`src/hooks/usePedido.js`): `cargando` muestra los esqueletos y `error` el aviso rojo con el mensaje del backend (`api/errores.js`).
- En producción el front se compila con `VITE_API_URL=/api` y lo sirve nginx (ver `deploy/nginx/Dockerfile` en la raíz y [PRUEBAS-Y-DESPLIEGUE.md](docs/PRUEBAS-Y-DESPLIEGUE.md)).

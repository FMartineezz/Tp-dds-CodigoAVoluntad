# Arquitectura

## Estructura de carpetas

```
packages/frontend/
├─ index.html            página única: aplica las mejoras de accesibilidad guardadas
├─ vite.config.js        build, CSS Modules y configuración de Vitest
├─ .env.example          variables de entorno (copiar como .env.local)
├─ public/               archivos que se sirven tal cual (favicon.svg)
├─ docs/                 esta documentación
└─ src/
   ├─ main.js            entrada: fuentes, estilos globales y render
   ├─ App.js             proveedores de contexto y tabla de rutas
   ├─ setupTests.js      preparación de Vitest
   ├─ estilos/           variables y CSS global
   ├─ atomos/            componentes mínimos
   ├─ moleculas/         componentes que combinan átomos
   ├─ organismos/        bloques completos de interfaz
   ├─ plantillas/        estructura común de página y menús
   ├─ paginas/           una carpeta por área, un archivo por pantalla
   ├─ api/               comunicación con el backend y con Keycloak
   ├─ contexto/          estado global: sesión y accesibilidad
   ├─ hooks/             lógica reutilizable sin interfaz
   ├─ datos/             textos fijos de la interfaz
   └─ utilidades/        funciones chicas sin estado
```

## Niveles de componentes

Los componentes siguen un diseño atómico de cinco niveles. Cada nivel solo importa de los anteriores:

```
estilos → átomos → moléculas → organismos → plantillas → páginas
```

| Nivel | Qué contiene | Ejemplos |
|---|---|---|
| Átomos | Piezas indivisibles, sin lógica de negocio | `Button`, `Field`, `Heading`, `Tag`, `StatusBadge`, `Icon` |
| Moléculas | Combinaciones de átomos con una función concreta | `Alert`, `Tabs`, `TagPicker`, `ConfirmDialog`, `Ticket`, `Pager` |
| Organismos | Bloques completos, algunos con acceso a datos | `Navbar`, `Footer`, `ProyectoCard`, `Campana`, diálogos, `SubirFoto` |
| Plantillas | Esqueleto común a todas las pantallas | `LayoutPrincipal`, `menus.js`, `disposicion.module.css` |
| Páginas | Pantallas asociadas a una ruta | `Proyectos`, `PanelOrg`, `FormProyecto` |

Con esta regla, un cambio en un átomo solo afecta a quienes lo usan y nunca a un nivel inferior. Dentro de un mismo nivel hay una sola excepción: un átomo puede usar las primitivas `Icon` y `Spinner` (`Button` muestra un `Spinner` mientras carga).

Los hooks, el contexto y las utilidades son transversales: cualquier nivel puede usarlos. Solo los organismos y las páginas acceden al backend: `SubirFoto` lo hace directamente, y `Campana` y `UltimaActividad` a través del hook `useNotificaciones`.

Cada nivel exporta sus componentes desde un `index.js`, de modo que las páginas importan con una sola línea:

```js
import { Button, Field, Heading } from '../../atomos';
import { Alert, ConfirmDialog } from '../../moleculas';
```

El catálogo completo está en [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md).

## Arranque de la aplicación

1. `index.html` tiene un `#root` vacío y un script inline que lee `localStorage['cav-accesibilidad']` y escribe `data-accesibilidad` en `<html>`. Así las mejoras de accesibilidad ya están aplicadas en el primer dibujo, sin parpadeo. Mientras baja el JS solo se ve el fondo, porque la hoja de estilos se carga en el `<head>`.
2. `src/main.js` importa las fuentes de `@fontsource` (Archivo con el eje de ancho `wdth`, IBM Plex Mono 400/500/600, IBM Plex Sans 400/600), después `estilos/index.css`, y monta `<App/>` dentro de un `<BrowserRouter>`.
3. `src/App.js` arma este árbol:

```
<AccesibilidadProvider>
  <AuthProvider cargando={<EsqueletoDeLaApp/>}>   ← inicializa Keycloak; hasta terminar muestra la barra y el esqueleto de una pantalla
    <Routes>
      <Route element={<LayoutPrincipal/>}>   ← navbar, contenido, pie y barra inferior móvil
        …todas las rutas…
      </Route>
    </Routes>
  </AuthProvider>
</AccesibilidadProvider>
```

No hay carga diferida (`React.lazy`): todas las pantallas se importan de forma estática y quedan en un único bundle. El detalle de las rutas está en [PANTALLAS.md](PANTALLAS.md) y el de la sesión en [SESION.md](SESION.md).

## Flujo de datos

```
pantalla ──usePedido(fn)──▶ src/api/<recurso>.js ──Axios──▶ backend
   ▲                              │
   └──── objeto "de la vista" ◀───┘  (adaptador: renombra campos, traduce ids, calcula estados)
```

- Las pantallas nunca usan Axios directamente: llaman funciones de `src/api/`.
- Cada módulo de `api/` traduce la respuesta del backend a la forma que usa la interfaz. Por ejemplo, `presentacion` pasa a `bio`, los ids de habilidades se traducen a títulos y el estado "abierto/cerrado" de un proyecto se calcula a partir de `finalizado`, `busquedaCerrada` y `fechaLimiteBusqueda`. Si el backend cambia el nombre de un campo, el arreglo se hace solo en el adaptador.
- Al enviar, el camino es el inverso: los títulos de habilidades vuelven a códigos, los contactos se normalizan y los campos vacíos se mandan como `null` o no se mandan.
- `usePedido` expone `cargando`, `datos` y `error`. Mientras carga, las pantallas muestran esqueletos (`CardsSkeleton`, `RowsSkeleton`). Si falla, muestran un `Alert` con el mensaje que mandó el backend (`mensajeDeError`).
- Para volver a pedir datos después de una acción, las pantallas incrementan un contador (`version` o `vuelta`) que forma parte de las dependencias de `usePedido`.

El detalle de cada módulo está en [DATOS-Y-API.md](DATOS-Y-API.md).

## Estado

No hay una librería de estado global. El estado se reparte así:

| Dónde | Qué guarda |
|---|---|
| `contexto/Auth.js` | Sesión de Keycloak, rol, perfil del usuario e id de su cuenta |
| `contexto/Accesibilidad.js` | Mejoras de accesibilidad activas |
| Estado local de cada pantalla | Filtros, pestañas, formularios, diálogos abiertos, avisos |
| URL | Ids de recursos (`:id`), y en algunos casos parámetros (`?volver=`, `?desde=`, `?colectivo=`, `?persona=&proyecto=`) |
| Caché de módulo en `api/` | Catálogo de habilidades y estadísticas: se piden una vez por pestaña y se descartan si el pedido falla |

Entre componentes no relacionados se usa un evento del navegador: `Mensajes` emite `cav-mensajes-actualizados` al marcar un chat como leído, y `LayoutPrincipal` lo escucha para actualizar el contador de no leídos.

## Convenciones

### Estructura de una pantalla

Cada archivo de `paginas/` empieza con un comentario de cabecera:

```
PANTALLA <Nombre>
Ruta: …
Quién la ve: …
Qué muestra: …
De dónde salen los datos: endpoints y funciones de api/
Para modificarla: …
PENDIENTE (backend|front): … (si corresponde)
ANATOMÍA DE ESTE ARCHIVO: índice de secciones
```

El cuerpo del componente se divide siempre en las mismas secciones, separadas con comentarios `// ───── N. NOMBRE ─────`:

1. **Datos y estado**: `useParams`, `useAuth`, `usePedido`, `useState`.
2. **Cálculos**: listas filtradas, contadores y valores derivados.
3. **Acciones**: funciones que llaman al backend o cambian el estado.
4. **Lo que se dibuja**: JSX, dividido en bloques comentados con `{/* BLOQUE: … */}`.

Entre la 1 y la 2 suele haber una sección "Espera y errores", que resuelve en orden: cargando, error, vacío y contenido.

Otros patrones que se repiten:

- **Pantallas de edición en dos componentes.** El primero carga los datos y el segundo recibe esos datos como props, para que `useState` arranque con los valores del backend. Lo usan `PerfilCol`, `PerfilOrg` y `FormProyecto`.
- **Avisos de acciones.** Se guardan en un estado (`aviso`, `errorAccion`) y se muestran con `<Alert onClose>`.
- **Validación.** Se hace en el front antes de enviar. Al fallar, `llevarAlPrimerError` desplaza la página y pone el foco en el primer campo con `aria-invalid="true"`.
- **Funciones compartidas por carpeta.** Cada área tiene un `auxiliares.js` con lo que usan varias pantallas (ver [PANTALLAS.md](PANTALLAS.md#auxiliares-por-área)).

### Nombres

El código está en castellano: componentes, funciones, variables, clases CSS y comentarios. Se mantienen en inglés los nombres de props heredados de convenciones comunes (`variant`, `size`, `onChange`, `open`) y algunos componentes base (`Button`, `Field`, `Tabs`).

### CSS Modules

Cada componente tiene su `.module.css` al lado. Al importarlo, la convención es:

- `s`: los estilos propios del archivo.
- `sh`: `plantillas/disposicion.module.css`, con las clases de disposición comunes (`page`, `form`, `table`, `stats`, `split`, `row`, `formActions`…).

`vite.config.js` define cómo se generan los nombres de clase (`generateScopedName`):

- Para todos los módulos, el nombre es `<Archivo>__<clase>`, sin hash. Por ejemplo, `.primary` de `Button.module.css` se ve en el navegador como `Button__primary`. Esto facilita inspeccionar el DOM, pero obliga a que no haya dos `.module.css` con el mismo nombre de archivo.
- Las clases de `disposicion.module.css` quedan sin prefijo (`page`, `form`…). Por eso esos nombres no deben repetirse en el CSS global de `estilos/`.

Algunos grupos comparten un mismo módulo: los tres diálogos usan `Dialogos.module.css`; `BottomNav`, `Campana` y `MenuUsuario` usan `BarraSuperior.module.css`; `ToggleAccesibilidad` e `IconoAccesibilidad` usan `ToggleAccesibilidad.module.css`.

Los componentes toman colores, tamaños y espacios de las variables definidas en `estilos/`. Ver [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md).

### JSX en archivos `.js`

Todos los componentes usan la extensión `.js`, igual que en Create React App. `vite.config.js` configura el plugin de React y esbuild para que procesen JSX en esos archivos (`loader: 'jsx'`).

## Dependencias

| Paquete | Para qué |
|---|---|
| `react`, `react-dom` 19 | Interfaz |
| `react-router-dom` 7 | Ruteo |
| `axios` | Pedidos HTTP |
| `keycloak-js` 26 | Inicio y cierre de sesión, renovación del token |
| `@hcaptcha/react-hcaptcha` | Captcha en los formularios de registro |
| `jszip`, `papaparse` | Leer el export de LinkedIn (`.zip` o `.csv`) en el registro de colaboradoras |
| `@fontsource-variable/archivo`, `@fontsource/ibm-plex-mono`, `@fontsource/ibm-plex-sans` | Fuentes servidas desde el propio sitio, sin pedir nada a terceros |

De desarrollo: `vite`, `@vitejs/plugin-react`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom` y `@testing-library/jest-dom`.

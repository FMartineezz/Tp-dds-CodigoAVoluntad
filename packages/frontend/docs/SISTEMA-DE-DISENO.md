# Sistema de diseño

## Línea visual

La estética es la de un impreso serigrafiado: fondo de papel crema, texto y bordes en tinta casi negra, pocos colores planos, títulos condensados en mayúsculas y sombras duras sin desenfoque, como un desfase de impresión. Los recursos concretos son:

- **Grano de papel** sobre toda la página: un ruido SVG con `mix-blend-mode: multiply` al 7 % de opacidad, que no se imprime.
- **Sombra de impresión** (`--shadow-print`): desplazada y sin desenfoque.
- **Sobreimpresión** (`Overprint`): dos tintas, azul y roja, levemente desalineadas.
- **Tinta roja** decorativa: la estrella ✺ del logo, el subrayado del ítem de menú activo y el giro del botón primario al pasar el mouse.
- **Elementos girados**: el botón primario al pasar el mouse (−1,2°), la tarjeta destacada (2,2°), el sello (14°) y la cinta del inicio (−0,6°).
- **Tarjetas tipo entrada** (`Ticket`), con un borde perforado.
- **Bordes de 2 px** en tinta y esquinas apenas redondeadas.

## Variables de diseño

Todo el aspecto sale de variables CSS definidas en [`src/estilos/`](../src/estilos/). `estilos/index.css` las carga en este orden:

1. `paleta.css`
2. `colores-semanticos.css`
3. `tipografia.css`
4. `titulos.css`
5. `espaciado-y-forma.css`
6. `base.css`
7. `accesibilidad.css`

### Paleta (`paleta.css`)

Es el único archivo con valores hexadecimales. Los nombres describen el color, no el uso, y la escala va de 100 (claro) a 900 (oscuro). Los contrastes están medidos sobre el fondo de la página.

| Variable | Hex | Uso |
|---|---|---|
| `--paper-100` | `#f8f2e4` | Superficie: tarjetas y formularios |
| `--paper-200` | `#efe6d2` | Fondo de la página |
| `--paper-300` | `#ddd0b3` | Esqueletos de carga |
| `--ink-900` | `#14110f` | Texto, bordes y botón principal (contraste 15:1) |
| `--ink-700` | `#5b5348` | Texto secundario (6:1) |
| `--red-500` | `#e0583f` | Tinta decorativa o texto muy grande (3:1) |
| `--red-700` | `#a63b2b` | Errores y acciones peligrosas (5,2:1) |
| `--blue-600` | `#3a54b4` | Acento, enlaces y avance (5,4:1) |
| `--blue-800` | `#2a3a80` | Botón primario al pasar el mouse |
| `--yellow-400` | `#eec654` | Avisos y estado "pendiente" |
| `--yellow-100` | `#f6ecc8` | Fondo de los avisos |
| `--sand-200` | `#e4d6b8` | Fondo de elementos al pasar el mouse o seleccionados |
| `--sand-400` | `#d2bd93` | Etiquetas, avatares y resaltados |
| `--orange-500` | `#e8843a` | Gráficos: postulaciones rechazadas, solo como relleno |
| `--green-700` | `#17632f` | Estados positivos (abierto, aceptada) |

La paleta tiene además una sección de accesibilidad, con dos colores que solo usan las mejoras de `accesibilidad.css`:

| Variable | Hex | Uso |
|---|---|---|
| `--white` | `#ffffff` | Cantidades escritas sobre el tramo verde del gráfico con texturas |
| `--red-050` | `#fff8f2` | Fondo de un campo con error |

Fuera de `paleta.css` no hay hex en el código (salvo `public/favicon.svg`, que es un archivo aparte).

### Roles de color (`colores-semanticos.css`)

Asignan un uso a cada color de la paleta. Cambiar un rol cambia ese uso en todo el sitio sin tocar la paleta.

| Rol | Color |
|---|---|
| `--color-bg` | `paper-200` |
| `--color-surface` | `paper-100` |
| `--color-on-strong` | `paper-100`: texto e íconos sobre fondos llenos (acento, peligro, éxito, tinta) |
| `--color-backdrop` | `ink-900` al 60 %: fondo detrás de un diálogo |
| `--color-shadow` | `ink-900` al 14 %: sombra de impresión |
| `--color-skeleton`, `--color-skeleton-shine` | `paper-300`, `paper-100`: bloques de carga y su brillo |
| `--color-text` | `ink-900` |
| `--color-text-muted` | `ink-700` |
| `--color-border` | `ink-900` |
| `--color-inverse-bg`, `--color-inverse-text` | `ink-900`, `paper-200` |
| `--color-accent`, `--color-focus` | `blue-600` |
| `--color-accent-hover` | `blue-800` |
| `--color-hover`, `--color-selected` | `sand-200` |
| `--color-fill` | `sand-400` |
| `--color-success` | `green-700` |
| `--color-danger` | `red-700` |
| `--color-warning`, `--color-warning-bg` | `yellow-400`, `yellow-100` |
| `--color-notification` | `red-700`: contadores de no leídos |
| `--color-print`, `--color-print-secondary` | `red-500`, `blue-600`: tintas decorativas |
| `--color-stamp` | `red-700`: sello |
| `--color-aceptada`, `--color-pendiente`, `--color-rechazada` | `green-700`, `yellow-400`, `orange-500` |

Los roles de accesibilidad están en una sección aparte y los usa solo `accesibilidad.css`:

| Rol | Color | Uso |
|---|---|---|
| `--color-a11y-numero-claro`, `--color-a11y-numero-oscuro` | `white`, `ink-900` | Cantidades dentro de los tramos del gráfico |
| `--color-a11y-rayas`, `--color-a11y-puntos` | `ink-900` al 45 % y al 55 % | Texturas de pendientes y rechazadas |
| `--color-a11y-rayas-suaves`, `--color-a11y-rayas-claras` | `ink-900` al 14 %, `white` al 18 % | Rayas de descartado y de la insignia de rechazada |
| `--color-a11y-campo-error` | `red-050` | Fondo de un campo con error |
| `--color-a11y-borde` | `ink-900` | Bordes que distinguen cada estado |
| `--color-a11y-rechazada` | `red-700` | Insignia de rechazada |
| `--color-a11y-hueco-doble` | `paper-200` | Hueco del borde doble de cerrado y finalizado |

Todos los componentes usan solo roles, nunca la paleta directamente. Si un componente necesita un color que no tiene rol, primero se agrega el rol en `colores-semanticos.css`.

Quedan dos casos con colores escritos a mano que no se reemplazan porque no son colores visibles: las máscaras (`mask-image`) de `UltimaActividad` e `Inicio`, y los SVG embebidos como máscara en `Checkbox` y `ListaDeAccesibilidad`. En una máscara solo importa la opacidad, y dentro de un SVG en `url(...)` no se pueden usar variables CSS.

### Tipografía (`tipografia.css`)

| Variable | Fuente | Uso |
|---|---|---|
| `--font-display` | Archivo (variable, con eje de ancho) | Títulos |
| `--font-mono` | IBM Plex Mono | Interfaz y texto general (es la fuente del `body`) |
| `--font-lectura` | IBM Plex Sans | Textos largos (`<Text variant="prose">`) |

| Variable | Tamaño | Uso |
|---|---|---|
| `--text-lead` | 1,25 rem | Bajada de sección |
| `--text-body` | 1,0625 rem (17 px) | Cuerpo |
| `--text-small` | 0,9375 rem | Etiquetas de campo y ayudas |
| `--text-label` | 0,875 rem | Rótulos, migas de pan y encabezados de tabla |

### Títulos (`titulos.css`)

Todos los niveles usan Archivo en peso 900, en mayúsculas y con un interletrado de −0,01 em. Cada nivel define su tamaño, su interlineado y su ancho de letra. El ancho se controla con `font-stretch` sobre el eje `wdth` de Archivo, y los títulos más grandes son los más condensados.

| Nivel | Tamaño | Interlineado | Ancho |
|---|---|---|---|
| `display` | `clamp(3.5rem, 2rem + 9vw, 9rem)` | 0,86 | 62 % |
| `h1` | `clamp(2.75rem, 1.6rem + 5vw, 5rem)` | 0,9 | 64 % |
| `h2` | `clamp(2rem, 1.4rem + 2.6vw, 3.25rem)` | 0,95 | 70 % |
| `h3` | `clamp(1.5rem, 1.2rem + 1.2vw, 2rem)` | 1 | 76 % |
| `h4` | 1,375 rem | 1,1 | 82 % |
| `h5` | 1,125 rem | 1,2 | 88 % |
| `h6` | 1 rem | 1,25 | 100 % |

Del `display` al `h3` el tamaño es fluido: crece con el ancho de la ventana entre un mínimo y un máximo. Las reglas se aplican a las etiquetas `h1` a `h6` y a las clases globales `.display` y `.h1` a `.h6`. Así el átomo `Heading` puede separar el nivel semántico del aspecto visual: por ejemplo, un `<h2>` con aspecto de `h3`.

### Espaciado y forma (`espaciado-y-forma.css`)

| Grupo | Variables |
|---|---|
| Espacios (base de 4 px) | `--space-1` 0,25 rem · `--space-2` 0,5 · `--space-3` 0,75 · `--space-4` 1 · `--space-5` 1,5 · `--space-6` 2 · `--space-7` 3 · `--space-8` 4 · `--space-9` 6 rem |
| Esquinas | `--radius` 8 px · `--radius-sm` 5 px |
| Bordes | `--border-w` 2 px · `--border` (2 px sólido) · `--border-thin` (1 px) |
| Sombra | `--shadow-print`: `4px 5px 0` en tinta al 14 % |
| Área táctil | `--tap-target` 3 rem (48 px): alto mínimo de botones y controles |
| Movimiento | `--ease` `cubic-bezier(0.2, 0.8, 0.2, 1)` · `--dur-fast` 150 ms |
| Diseño | `--container` 72 rem · `--gutter` `clamp(1.25rem, 5vw, 4rem)` |

### Estilos base (`base.css`)

- **Reset**: `box-sizing: border-box`, márgenes en cero e imágenes con `max-width: 100%`.
- **Movimiento**: con `prefers-reduced-motion: reduce` se anulan las animaciones y transiciones, salvo en los elementos marcados con `data-movimiento-necesario` (por ejemplo, el spinner).
- **Foco**: `:focus-visible` con un contorno de 3 px en `--color-focus` y 3 px de separación.
- **Utilidades**: `.sr-only` (visible solo para lectores de pantalla), `.skip-link` (aparece al recibir el foco) y `.container`.
- **Área con sesión**: dentro de `[data-area='app']`, el botón primario es azul en lugar de negro.

`accesibilidad.css` se describe en [ACCESIBILIDAD.md](ACCESIBILIDAD.md).

## Componentes

### Átomos

Se exportan desde [`atomos/index.js`](../src/atomos/index.js). `Icon`, `Avatar` y `Progress` tienen export nombrado; el resto, export por defecto.

| Átomo | Qué es | Props principales (valor por defecto) | Accesibilidad |
|---|---|---|---|
| `Heading` | Título | `level` (2), `as`, `size` (`display`, `h1`…`h6`) | Etiqueta real `h{level}` o `as`, independiente del aspecto |
| `Text` | Párrafo | `as` (`p`), `variant` (`body`, `lead`, `prose`, `small`, `muted`) | Ancho máximo de 62 caracteres |
| `Eyebrow` | Antetítulo en mayúsculas | `tag` (resaltado opcional) | |
| `Overprint` | Palabra con efecto de dos tintas | `children` (texto) | La parte decorativa se oculta; el texto real queda en `.sr-only` |
| `Highlight` | Palabra resaltada | `children` | `<mark>` |
| `Button` | Botón o enlace con aspecto de botón | `as` (`button`, `a` o `Link`), `variant` (`primary`, `secondary`, `success`, `danger`, `link`), `size` (`md`, `lg`), `loading`, `disabled`, `fullWidth`, `iconRight` | `type="button"` por defecto. Cuando está bloqueado usa `aria-disabled` en lugar de `disabled`, así sigue recibiendo el foco y se puede leer. Con `loading` agrega `aria-busy` y un `Spinner`. |
| `NavItem` | Ítem del menú | `as`, `active` | `aria-current="page"` cuando está activo |
| `Logo` | Marca "Código a Voluntad ✺" | `as` | La estrella se oculta a lectores de pantalla |
| `Tag` | Etiqueta | `tone` (`outline`, `sand`, `blue`, `yellow`) | |
| `StatusBadge` | Estado de un proyecto o postulación | `status` | Siempre lleva un glifo (● ■ ◷ ✓ ✕) y texto, nunca depende solo del color |
| `Stamp` | Sello circular girado | `children` | Decorativo |
| `Field` | Campo de formulario | `as` (`input`, `textarea`, `select`), `label`, `hint`, `error`, `required`, `optional` | Une etiqueta, ayuda y error con `htmlFor`, `aria-describedby` y `aria-invalid`. Indica "(obligatorio)" u "(opcional)" en el texto. Letra de 16 px para que iOS no haga zoom. |
| `Checkbox` | Casilla con su texto | `children` y las props del `<input>` | Casilla nativa dentro de su `<label>`, con 2,75 rem de alto mínimo |
| `Spinner` | Indicador de carga | `label` ("Cargando"), `inline` | `role="status"`. Con movimiento reducido gira más lento en lugar de detenerse, para que se siga notando que algo carga. |
| `Skeleton` | Bloque de carga | `lines` (3), `height` | Se oculta a lectores de pantalla |
| `Grid` | Grilla de tarjetas del mismo alto | `children` | `<ul>` con un `<li>` por tarjeta |
| `Icon` | Ícono de línea en SVG | `name`, `size` (14) | Se oculta a lectores de pantalla. Hay 22 íconos dibujados a mano en una grilla de 12×12. |
| `Avatar` | Foto o iniciales | `nombre`, `foto`, `size` (56), `square` | `alt=""`, porque el nombre siempre está escrito al lado |
| `Progress` | Barra de avance | `value` (0 a 100), `label` | `role="img"` con `aria-label` "N por ciento de avance" |

### Moléculas

Se exportan desde [`moleculas/index.js`](../src/moleculas/index.js).

| Molécula | Qué es | Props principales | Accesibilidad y teclado |
|---|---|---|---|
| `Ticket`, `TicketRow` | Tarjeta de proyecto con borde perforado | `meta`, `status`, `title`, `titleAs`, `tilt`, `stamp`, `footer`; filas con `label` | `<article>` con las filas en una lista de definiciones (`<dl>`) |
| `Alert` | Aviso | `kind` (`info`, `success`, `error`, `warning`), `title`, `onClose` | `role="alert"` para errores y `role="status"` para el resto. Un error que queda fuera de la vista se desplaza hasta hacerse visible. |
| `ConfirmDialog` | Ventana de confirmación | `open`, `title`, `confirmLabel`, `cancelLabel`, `danger`, `loading`, `onConfirm`, `onCancel` | `<dialog>` nativo con `showModal()`, que atrapa el foco. Escape y el clic en el fondo cancelan. |
| `Tabs` | Pestañas | `tabs` (`[{ id, label }]`), `value`, `onChange` | Roles `tablist`, `tab` y `tabpanel`. Las flechas izquierda y derecha cambian de pestaña; solo la activa está en el orden de tabulación. |
| `Pager` | Paginación | `page`, `pages`, `onChange` | `<nav aria-label="Paginación">`, con `aria-current` en la página actual. No se muestra si hay una sola página. |
| `Crumbs` | Migas de pan | `items` (`[{ label, to }]`) | `<nav>` con una lista ordenada. El último ítem lleva `aria-current="page"`. |
| `TagPicker` | Selector múltiple con buscador | `label`, `value`, `options`, `onChange`, `hint`, `error` | Patrón combobox con `listbox`. Teclado: flechas arriba y abajo para recorrer, Enter para elegir o quitar, Escape para cerrar, Retroceso con el campo vacío para quitar la última elegida. La búsqueda ignora mayúsculas y tildes. |
| `ContactosEditor` | Lista de medios de contacto | `value` (`[[tipo, dato]]`), `onChange`, `accion` | Cada botón de quitar dice qué contacto quita. Enter en el campo agrega el contacto. |
| `Estrellas` | Puntaje de 1 a 5 | `valor` | `role="img"` con `aria-label` "N de 5" |
| `Barras` | Gráfico de barras horizontales | `titulo`, `datos` (`[[etiqueta, valor]]`), `unidad` | `<figure>` con los valores escritos como texto |
| `BarrasApiladas` | Barras de aceptadas, pendientes y rechazadas | `titulo`, `datos` | El gráfico se oculta a lectores de pantalla y en su lugar hay una descripción en palabras. Admite texturas (ver [ACCESIBILIDAD.md](ACCESIBILIDAD.md)). |
| `Marquee` | Cinta de textos que se desplaza | `items`, `label` | Se detiene al pasar el mouse. Con movimiento reducido queda quieta, con scroll horizontal. |
| `Stat` | Cifra grande con rótulo e ícono | `value`, `label`, `icon` | La animación del número se oculta; el valor final está en `.sr-only` |
| `CardsSkeleton`, `RowsSkeleton`, `PageSkeleton` | Esqueletos de carga para tarjetas, filas y una pantalla entera | `n` (salvo `PageSkeleton`) | `aria-busy` y el anuncio "Cargando…" |
| `Captcha` | Widget de hCaptcha | `onChange(token)`, `error`, `ref` | Toma la clave de `VITE_HCAPTCHA_SITEKEY`, en castellano. El `ref` permite reiniciarlo. |

### Organismos

Se exportan desde [`organismos/index.js`](../src/organismos/index.js).

| Organismo | Qué es | Detalles |
|---|---|---|
| `Navbar` | Barra superior de tres columnas: logo, menú y acciones | En pantallas de hasta 860 px el menú se colapsa detrás de un botón "Menú" con `aria-expanded` |
| `BottomNav` | Barra inferior fija para celulares con sesión | Muestra la burbuja de no leídos, con texto equivalente para lectores de pantalla |
| `MenuUsuario` | Menú desplegable "Mi cuenta" | Mi perfil (salvo para administración), accesibilidad y Salir. Se cierra con Escape o con un clic afuera. |
| `Campana` | Notificaciones | Contador de no leídas y panel desplegable. Los datos salen de `useNotificaciones`. |
| `ToggleAccesibilidad` | Botón de mejoras de accesibilidad para visitantes sin sesión | Indica que hay mejoras activas con un aro doble y una ✓, no solo con color. Escape devuelve el foco al botón. El ícono es un SVG inline (`IconoAccesibilidad`) que toma los colores de las variables. |
| `ListaDeAccesibilidad` | Casillas de las mejoras y "Seleccionar todas" | `<fieldset>` con `<legend>`. "Seleccionar todas" queda en estado indeterminado si solo hay algunas activas. |
| `Footer` | Pie de página | Enlaces de `ENLACES_PIE` dentro de un `<nav>` |
| `ProyectoCard` | Tarjeta de proyecto | Construida sobre `Ticket`. Recibe `p` (el proyecto adaptado), `footer` para los botones y `extra` para filas propias de cada pantalla. |
| `PostularDialog` | Postulación a un perfil | Permite elegir el perfil y si la postulación es pública o anónima |
| `DenunciaDialog` | Denuncia | Motivo (de `MOTIVOS_DENUNCIA`) y descripción obligatoria |
| `ValoracionDialog` | Valoración | Puntaje de 1 a 5 y comentario opcional |
| `SubirFoto` | Subir, cambiar o quitar una foto de perfil | Llama a `api/fotos.js` directamente. Ver [DATOS-Y-API.md](DATOS-Y-API.md#fotos-de-perfil). |
| `UltimaActividad` | Notificaciones recientes en los paneles | Muestra dos y despliega el resto con "Ver todas". Si no hay notificaciones, no se muestra. |

Los tres diálogos están construidos sobre `ConfirmDialog`.

# Accesibilidad

El objetivo es cumplir las pautas WCAG 2.2 en nivel AA. La pantalla `/accesibilidad` lo declara públicamente.

## Criterios aplicados en todo el sitio

| Criterio | Cómo se resuelve |
|---|---|
| Idioma | `<html lang="es">` |
| Saltar la navegación | Enlace "Saltar al contenido" al principio de cada página, visible al recibir el foco |
| Foco visible | `:focus-visible` con un contorno azul de 3 px en todos los controles |
| Contraste | Colores de texto con contraste medido: 15:1 para el texto principal, 6:1 para el secundario y más de 4,5:1 para enlaces y errores (ver [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md#paleta-paletacss)) |
| Información que no depende solo del color | `StatusBadge` siempre muestra un glifo y un texto. Los gráficos tienen una descripción en palabras. |
| Áreas táctiles | Botones y controles de 48 px de alto (`--tap-target`), y nunca menos de 44 px |
| Formularios | Cada campo tiene su etiqueta asociada. La ayuda y el error se leen junto con el campo (`aria-describedby`), y los inválidos llevan `aria-invalid`. Al enviar con errores, el foco va al primero. |
| Avisos | Los errores usan `role="alert"` y el resto de los avisos `role="status"`. Los contadores de resultados se anuncian. |
| Carga | Los esqueletos anuncian "Cargando…" y los botones que esperan una respuesta llevan `aria-busy` |
| Teclado | Pestañas con flechas, selector de etiquetas con flechas, Enter y Escape, y paneles desplegables que se cierran con Escape y devuelven el foco. Los diálogos usan `<dialog>` nativo, que atrapa el foco. |
| Movimiento | Se respeta `prefers-reduced-motion`. Además existe la mejora "Reducir animaciones", independiente de la configuración del sistema. |
| Zoom en celulares | Los campos de texto usan letra de 16 px, para que iOS no haga zoom al enfocarlos |
| Navegación | Migas de pan con `aria-current`, menús dentro de `<nav>` con nombre, y el ítem de la página actual marcado |

La suite de pruebas incluye un archivo dedicado a la accesibilidad (ver [PRUEBAS-Y-DESPLIEGUE.md](PRUEBAS-Y-DESPLIEGUE.md)).

## Mejoras opcionales

Además de lo anterior, cada persona puede activar cuatro mejoras independientes. Están pensadas sobre todo para personas con daltonismo o baja visión, y para quienes se marean con el movimiento.

| Id | Nombre en pantalla | Qué cambia |
|---|---|---|
| `graficos` | Texturas en gráficos | En `BarrasApiladas`, cada tramo tiene una textura además del color: aceptadas lisas, pendientes rayadas y rechazadas con puntos. Dentro de cada tramo se escribe la cantidad, solo si entra. |
| `iconos` | Errores y estados con íconos | Los campos con error tienen borde punteado y su etiqueta suma "· con error"; el mensaje de error empieza con ⚠. Las etiquetas de estado de administración suman un glifo: ◷ en espera, ◐ en revisión, ✓ cerrado, ✕ descartado. |
| `bordes` | Bordes distintivos | Cada estado se distingue por la forma del borde: rayado para pendiente, rayas y borde grueso para rechazada, doble para cerrada o finalizada. |
| `animaciones` | Reducir animaciones | Aplica lo mismo que `prefers-reduced-motion`, aunque el sistema no lo pida. También detiene las animaciones hechas con JavaScript (el conteo de cifras y el desplazamiento automático). |

### Cómo funcionan

- La lista de mejoras está en `OPCIONES_DE_ACCESIBILIDAD`, en [`contexto/Accesibilidad.js`](../src/contexto/Accesibilidad.js). Los ids coinciden con los del modelo de preferencias del backend.
- Las mejoras activas se escriben como una lista de ids en `<html data-accesibilidad="graficos bordes">`.
- [`estilos/accesibilidad.css`](../src/estilos/accesibilidad.css) define cada mejora con un selector como `:root[data-accesibilidad~='bordes']`. Las reglas no se aplican a clases propias de los componentes, sino a atributos que los componentes exponen con ese fin: `data-status`, `data-grupo`, `data-tramo`, `data-field-error`, `aria-invalid`. Así el CSS de accesibilidad no depende de los nombres de clase.
- Los colores de las mejoras salen de los roles `--color-a11y-*` de `colores-semanticos.css`, que a su vez usan la sección de accesibilidad de `paleta.css` (ver [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md)).
- Para la animación, `utilidades/sinAnimaciones.js` consulta tanto la preferencia del sistema como la mejora activa. `useConteo` observa los cambios del atributo `data-accesibilidad` para reaccionar sin recargar la página.

### Dónde se eligen

| Lugar | Quién | Comportamiento |
|---|---|---|
| Botón de accesibilidad en la barra superior (`ToggleAccesibilidad`) | Visitantes sin sesión | Cada casilla se aplica al instante |
| Pantalla `/accesibilidad` | Cualquiera, con o sin sesión. Con sesión se llega desde "Mi cuenta". | Los cambios se aplican recién al tocar "Guardar preferencias". Con sesión se guardan en la cuenta. |

Los dos lugares comparten el mismo estado: lo que se activa en uno aparece activado en el otro.

### Dónde se guardan

| Dónde | Cuándo | Detalle |
|---|---|---|
| `localStorage['cav-accesibilidad']` | Siempre | Lista de ids en JSON. Si el valor guardado está dañado, se empieza sin mejoras. |
| La cuenta, en el backend | Con sesión | `PUT /preferencias/accesibilidad` al guardar, y `GET` al iniciar sesión (`usePreferenciasDeLaCuenta`) |

Antes de que cargue React, un script en `index.html` aplica lo que haya en `localStorage`. Así la página se dibuja con las mejoras desde el principio, sin un parpadeo con el estilo por defecto.

Si el backend falla al guardar, la pantalla avisa y no aplica los cambios, para que lo que se ve coincida con lo guardado.

## Pantalla `/accesibilidad`

Muestra:

- Las pautas que sigue el sitio.
- El formulario de mejoras: `ListaDeAccesibilidad` en columnas. Edita un borrador, así que nada cambia hasta guardar, y el botón "Guardar preferencias" está deshabilitado mientras no haya cambios.

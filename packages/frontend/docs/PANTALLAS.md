# Rutas y pantallas

## Tabla de rutas

Todas las rutas están declaradas en [`src/App.js`](../src/App.js) y comparten la plantilla `LayoutPrincipal`. Las privadas van envueltas en `<Privada rol="…">` (ver [SESION.md](SESION.md#protección-de-rutas)).

### Públicas

| Ruta | Componente | Archivo |
|---|---|---|
| `/` | `Inicio` | `paginas/publico/Inicio.js` |
| `/proyectos` | `Proyectos` | `paginas/publico/Proyectos.js` |
| `/proyectos/:id` | `DetalleProyecto` | `paginas/publico/DetalleProyecto.js` |
| `/colectivos` | `Colectivos` | `paginas/publico/Colectivos.js` |
| `/colectivos/:id` | `DetalleColectivo` | `paginas/publico/DetalleColectivo.js` |
| `/como-funciona` | `ComoFunciona` | `paginas/publico/ComoFunciona.js` |
| `/terminos` | `Info tema="terminos"` | `paginas/publico/Info.js` |
| `/accesibilidad` | `Info tema="accesibilidad"` | `paginas/publico/Info.js` |
| `/api-estadisticas` | `Info tema="api"` | `paginas/publico/Info.js` |
| `/contacto` | `Info tema="contacto"` | `paginas/publico/Info.js` |
| `/reportar` | `ReportarProblema` | `paginas/publico/ReportarProblema.js` |
| `/ingresar` | `Ingresar` | `paginas/acceso/Ingresar.js` |
| `/comprobar-perfil` | `ComprobarPerfil` | `paginas/acceso/ComprobarPerfil.js` |
| `/registro` | `ElegirTipoCuenta` | `paginas/acceso/ElegirTipoCuenta.js` |
| `/registro/colaboradora` | `RegistroColaboradora` | `paginas/acceso/RegistroColaboradora.js` |
| `/registro/organizacion` | `RegistroOrganizacion` | `paginas/acceso/RegistroOrganizacion.js` |
| `/sin-permiso` | `SinPermiso` | `paginas/sistema/Errores.js` |
| `*` | `NoEncontrado` | `paginas/sistema/Errores.js` |

### Colaboradora (`rol="col"`)

| Ruta | Componente | Archivo |
|---|---|---|
| `/panel` | `PanelCol` | `paginas/colaboradora/PanelCol.js` |
| `/panel/postulaciones` | `PostulacionesCol` | `paginas/colaboradora/PostulacionesCol.js` |
| `/panel/proyectos` | `ProyectosCol` | `paginas/colaboradora/ProyectosCol.js` |
| `/panel/mensajes` | `Mensajes rol="col"` | `paginas/compartidas/Mensajes.js` |
| `/panel/perfil` | `PerfilCol` | `paginas/colaboradora/PerfilCol.js` |

### Organización (`rol="org"`)

| Ruta | Componente | Archivo |
|---|---|---|
| `/org` | `PanelOrg` | `paginas/organizacion/PanelOrg.js` |
| `/org/proyectos` | `ProyectosOrg` | `paginas/organizacion/ProyectosOrg.js` |
| `/org/proyectos/nuevo` | `FormProyecto` | `paginas/organizacion/FormProyecto.js` |
| `/org/proyectos/:id/editar` | `FormProyecto` (modo edición) | `paginas/organizacion/FormProyecto.js` |
| `/org/proyectos/:id/postulaciones` | `PostulacionesOrg` | `paginas/organizacion/PostulacionesOrg.js` |
| `/org/proyectos/:id/equipo` | `EquipoOrg` | `paginas/organizacion/EquipoOrg.js` |
| `/org/colaboradoras` | `BuscarColaboradoras` | `paginas/organizacion/BuscarColaboradoras.js` |
| `/org/colaboradoras/:id` | `PerfilColaboradora` | `paginas/organizacion/PerfilColaboradora.js` |
| `/org/mensajes` | `Mensajes rol="org"` | `paginas/compartidas/Mensajes.js` |
| `/org/perfil` | `PerfilOrg` | `paginas/organizacion/PerfilOrg.js` |

### Administración (`rol="adm"`)

Las rutas de administración van bajo `/admin/` para no pisar `/proyectos`, `/colectivos` ni `/panel`.

| Ruta | Componente | Archivo |
|---|---|---|
| `/admin` | `PanelAdm` | `paginas/admin/PanelAdm.js` |
| `/admin/denuncias` | `DenunciasAdm` | `paginas/admin/DenunciasAdm.js` |
| `/admin/denuncias/:id` | `DenunciaAdm` | `paginas/admin/DenunciaAdm.js` |
| `/admin/problemas` | `ProblemasAdm` | `paginas/admin/ProblemasAdm.js` |
| `/admin/colectivos` | `ColectivosAdm` | `paginas/admin/ColectivosAdm.js` |
| `/admin/proyectos` | `ProyectosAdm` | `paginas/admin/ProyectosAdm.js` |
| `/admin/colaboradoras` | `ColaboradorasAdm` | `paginas/admin/ColaboradorasAdm.js` |
| `/admin/colaboradoras/:id` | `PerfilColaboradoraAdm` | `paginas/admin/PerfilColaboradoraAdm.js` |

En total son 41 rutas: 18 públicas (incluida la de 404), 5 de colaboradora, 10 de organización y 8 de administración.

Las pantallas de detalle que reciben un id muestran `NoEncontrado` dentro de la propia ruta cuando el backend responde 404, con el código y el mensaje que mandó: `DetalleProyecto`, `DetalleColectivo`, `FormProyecto`, `PostulacionesOrg`, `EquipoOrg`, `PerfilColaboradora`, `DenunciaAdm` y `PerfilColaboradoraAdm`.

## Plantilla común

### `LayoutPrincipal`

[`plantillas/LayoutPrincipal.js`](../src/plantillas/LayoutPrincipal.js) envuelve todas las rutas y dibuja:

1. Un enlace "Saltar al contenido" que lleva a `#contenido`.
2. La `Navbar`, con el logo (enlace a `/`), los ítems del menú del rol y, a la derecha:
   - sin sesión: el botón de accesibilidad (`ToggleAccesibilidad`) y "Ingresar";
   - con sesión: la `Campana` de notificaciones (salvo para administración) y el menú "Mi cuenta" (`MenuUsuario`).
3. `<main id="contenido">` con la pantalla de la ruta (`<Outlet/>`). Con sesión lleva `data-area="app"`, que hace que el botón primario se pinte de azul en lugar de negro.
4. El `Footer`.
5. Con sesión, en pantallas de hasta 800 px, la barra inferior fija `BottomNav` con los mismos destinos que el menú. Por encima de 800 px no se muestra. Aparte, la `Navbar` se colapsa detrás de un botón "Menú" en pantallas de hasta 860 px.

Además:

- Lleva la página arriba de todo en cada cambio de ruta.
- Pide la cantidad de mensajes sin leer (`obtenerCantidadNoLeidos`) al cambiar de ruta y cuando recibe el evento `cav-mensajes-actualizados`. La muestra como una burbuja en el ítem "Mensajes", con texto equivalente para lectores de pantalla.
- Llama a `usePreferenciasDeLaCuenta()`, que aplica las mejoras de accesibilidad guardadas en la cuenta al iniciar sesión.

### Menús

[`plantillas/menus.js`](../src/plantillas/menus.js) define qué ve cada rol. Cada ítem es `[ruta, texto, end]`; `end` indica que solo se marca activo en la ruta exacta.

| Rol | Ítems |
|---|---|
| Sin sesión | Proyectos (`/proyectos`) · Colectivos (`/colectivos`) · Cómo funciona (`/como-funciona`) |
| `col` | Mi panel (`/panel`) · Proyectos (`/proyectos`) · Postulaciones (`/panel/postulaciones`) · Mensajes (`/panel/mensajes`) |
| `org` | Panel (`/org`) · Mis proyectos (`/org/proyectos`) · Colaboradores (`/org/colaboradoras`) · Mensajes (`/org/mensajes`) |
| `adm` | Panel (`/admin`) · Denuncias · Problemas · Colectivos · Proyectos · Personas (todas bajo `/admin/`) |

Otras exportaciones de `menus.js`:

- `ICONOS`: el ícono de cada ítem en la barra inferior móvil, en el mismo orden que el menú.
- `ETIQUETA_MOVIL`: textos más cortos para la barra inferior ("Mis proyectos" → "Proyectos", "Colaboradores" → "Personas").
- `destinosMovil(rol, noLeidos)`: arma los ítems de `BottomNav`.
- `ENLACES_PIE`: Términos y condiciones, Accesibilidad, API de estadísticas, Contacto y Reportar un problema. Este último agrega `?desde=<ruta actual>` para que el formulario sepa dónde pasó el problema.

### Disposición

[`plantillas/disposicion.module.css`](../src/plantillas/disposicion.module.css) tiene las clases de disposición que usan todas las pantallas (importadas como `sh`):

| Clase | Uso |
|---|---|
| `page` | Contenedor de la pantalla |
| `stats`, `stat` | Fila de cifras del panel |
| `split`, `column`, `row`, `spaceBetween` | Columnas y filas |
| `bar`, `barInfo` | Barra de aviso con acción |
| `form` | Grilla de formulario de dos columnas, con `twoRows`, `fullWidth` y `centered` para casos especiales |
| `photo` | Bloque de foto del perfil |
| `formActions` | Botones al pie de un formulario |
| `table` | Tabla que en pantallas angostas se apila: cada celda muestra su rótulo, tomado de `data-l` |

## Pantallas públicas

### Inicio (`/`)

Pide en paralelo tres cosas independientes, cada una con su propio `usePedido`: estadísticas (`obtenerEstadisticas`), los 20 proyectos más nuevos (`obtenerProyectos`) y el catálogo de habilidades (`obtenerHabilidades`). Si una falla, las demás se muestran igual.

Bloques, en orden:

1. **Portada**: título "Tu código puede cambiar algo.", botones "Quiero colaborar" y "Somos una organización" (los dos llevan a `/ingresar`), y una tarjeta con el primer proyecto abierto.
2. **Cinta** (`Marquee`) con los títulos de las habilidades del catálogo.
3. **Cifras** (`Stat`): proyectos, colectivos y proyectos finalizados. Si las estadísticas no llegan, un aviso informativo.
4. **Proyectos abiertos**: los 3 primeros con estado "abierto" entre los 20 más nuevos, con enlace a "Ver todos".
5. **La plataforma en números**: `Barras` con colectivos por ubicación y `BarrasApiladas` con los proyectos con más postulaciones, separadas en aceptadas, pendientes y rechazadas. Muestra hasta 6 de cada uno.
6. **Cómo funciona**: tres pasos fijos.

El endpoint de estadísticas tiene un límite de 5 pedidos cada 20 minutos por IP. Para no gastarlo, `api/estadisticas.js` guarda la respuesta durante toda la sesión de la pestaña y la manda con una API key (ver [DATOS-Y-API.md](DATOS-Y-API.md#estadisticasjs)).

### Proyectos (`/proyectos`)

Listado paginado de 6 proyectos por página, con filtros resueltos por el backend:

- **Buscar**: texto libre, con 300 ms de espera después de la última tecla (`useDemorado`).
- **Estado**: "Buscan gente" (abierto), en curso o finalizado.
- **Modalidad**: gratuita, incentivo económico o posible contratación.
- **Habilidad**: una del catálogo.

Con sesión de colaboradora aparece además la casilla "Mostrar solo proyectos abiertos que encajan con mis habilidades". Mientras está tildada usa el endpoint de proyectos acordes (`obtenerProyectosAcordes`) y deshabilita los demás filtros.

Cada cambio de filtro vuelve a la página 1. Hay un botón "Limpiar filtros" y un contador de resultados anunciado a lectores de pantalla (`role="status"`). Los resultados se muestran como `ProyectoCard` dentro de una `Grid`, con `Pager` abajo. Si no hay resultados, el texto cambia según el caso: sin filtros, con filtros o con "solo los que encajan".

### Detalle de proyecto (`/proyectos/:id`)

Carga el proyecto y, en paralelo, su colectivo y los ocupantes de cada perfil (`obtenerOcupantesDelProyecto`). Si alguno de esos dos falla, la pantalla se muestra igual sin esa parte. Con sesión de colaboradora también trae sus postulaciones y sus colaboraciones, para saber a qué perfiles ya se postuló y si participa del proyecto.

Columna principal:

- Título con el estado (`StatusBadge`), descripción y enlace al colectivo con su foto.
- Barra de avance (`Progress`), calculada como la suma de los porcentajes de los logros.
- Una tarjeta por perfil buscado, con habilidades requeridas, habilidades que suman, dedicación, modalidad y cupo ("X de Y lugares ocupados" o "sin cupo máximo"). Los perfiles completos o con la búsqueda cerrada se muestran plegados dentro de un `<details>`.
- La acción de cada perfil depende de quién mira:

  | Quién | Acción |
  |---|---|
  | Organización | Ninguna |
  | Colaboradora que ya se postuló | Insignia "pendiente" |
  | Cualquiera, con la búsqueda cerrada | Botón deshabilitado "Búsqueda cerrada" |
  | Colaboradora | "Postularme", que abre `PostularDialog` con el perfil ya elegido |
  | Visitante | Enlace a `/ingresar?volver=/proyectos/:id` |

- "Denunciar al colectivo", solo para la colaboradora que participa del proyecto. Pasa a "Ya denunciado" si la denuncia ya existe o se hizo en esta visita.

Ficha lateral, fija al hacer scroll (`useFichaPegajosa`): fecha de creación (sacada de los primeros 8 caracteres del `_id` de MongoDB, que codifican la fecha), estado de la búsqueda, fecha límite y fecha de cierre automático, enlaces al sistema y a donaciones, integrantes del equipo y logros con su enlace al código fuente.

Al postularse, el perfil queda marcado como postulado en el estado local, sin volver a pedir el proyecto. Si el backend responde `ERR-VAL-1007` (a la persona le faltan habilidades requeridas), el aviso de error agrega un enlace a "Revisar mis habilidades".

### Colectivos (`/colectivos`) y detalle (`/colectivos/:id`)

El directorio muestra 6 colectivos por página, del más nuevo al más viejo. Cada fila tiene foto, nombre, tipo, ubicación y cantidad de proyectos, y lleva al detalle.

El detalle muestra:

- Cabecera con nombre, descripción, tipo, ubicación, redes sociales y foto.
- Sus proyectos, paginados de a 6.
- Valoraciones recibidas, sin identificar quién las escribió.
- "Denunciar", solo para una colaboradora que tenga una colaboración con ese colectivo. Abre `DenunciaDialog`.

### Cómo funciona (`/como-funciona`)

Dos columnas ("Si sos una organización" y "Si querés colaborar") y preguntas frecuentes en acordeón. Cada pregunta es un botón con `aria-expanded`. Los textos salen de `FAQ` en `datos/datos.js`.

### Información (`/terminos`, `/accesibilidad`, `/api-estadisticas`, `/contacto`)

Un solo componente, `Info`, que recibe el tema por props:

- **terminos**: índice lateral con anclas y cinco cláusulas numeradas.
- **api**: documentación pública del endpoint `GET /estadisticas`: para qué sirve, límite de pedidos, tabla de campos y ejemplos en pestañas (curl, JavaScript y "Respuesta en vivo"). La pestaña en vivo pide las estadísticas solo cuando se abre y muestra el JSON crudo.
- **accesibilidad**: pautas que sigue el sitio (WCAG 2.2 AA) y el formulario de mejoras de accesibilidad. Ver [ACCESIBILIDAD.md](ACCESIBILIDAD.md#pantalla-accesibilidad).
- **contacto**: dirección de correo.

### Reportar un problema (`/reportar`)

Formulario público para avisar de errores o hacer sugerencias:

| Campo | Obligatorio | Detalle |
|---|---|---|
| ¿Qué querés contarnos? | — | Error, sugerencia u otro |
| ¿Dónde pasó? | No | Se completa con `?desde=` si se llega desde el pie |
| ¿Qué pasó? | Sí | Hasta 2000 caracteres |
| Tu correo | No | Se valida el formato |

Al enviarlo (`enviarReporte`) muestra "¡Gracias por avisar!" con un botón para volver a la pantalla de origen. Los reportes se gestionan en `/admin/problemas`.

## Acceso y registro

El inicio de sesión lo resuelve Keycloak. El recorrido completo está en [SESION.md](SESION.md#recorrido-de-inicio-de-sesión).

### Ingresar (`/ingresar`) y Comprobar perfil (`/comprobar-perfil`)

- **Ingresar**: si no hay sesión, llama a `entrar(volver)`, que redirige al login de Keycloak con vuelta a `/comprobar-perfil` (y el `?volver=` que haya traído). Si ya hay sesión, va directo a `/comprobar-perfil`. Mientras tanto muestra `PageSkeleton`.
- **Comprobar perfil**: no hace pedidos. Lee la sesión que ya armó `AuthProvider` y deriva:

  | Sesión | Destino |
  |---|---|
  | Sin sesión | `/ingresar` |
  | Perfil sin completar | `/registro` |
  | Con `?volver=` de este sitio | Esa ruta |
  | Rol `col` | `/panel` |
  | Rol `org` | `/org` |
  | Rol `adm` | `/admin` |
  | Otro caso | `/sin-permiso` |

  Si el pedido a `/auth/estado` falló, muestra un aviso y un botón "Reintentar" (que llama a `recargarPerfil()`). Mientras reintenta, `PageSkeleton`.

### Elegir tipo de cuenta (`/registro`)

Dos opciones a pantalla completa: "Quiero colaborar" (`/registro/colaboradora`) y "Somos una organización" (`/registro/organizacion`).

### Registro de colaboradora (`/registro/colaboradora`)

| Campo | Obligatorio | Detalle |
|---|---|---|
| Nombre de fantasía | Sí | |
| Sobre vos | Sí | Texto largo |
| Nombre, apellido | No | |
| Pronombres | No | Separados por coma; se envían como lista |
| Cuenta de GitHub o GitLab | Sí | |
| Habilidades | No | `TagPicker` con el catálogo |
| Permitir mensajes de organizaciones | — | Tildado por defecto |
| Contactos | — | `ContactosEditor`: correo, WhatsApp o SMS |
| Captcha | Sí | hCaptcha |
| Acepto los términos | Sí | |

El botón "Importar desde LinkedIn" acepta el `.zip` que exporta LinkedIn o sus `.csv` sueltos (ver [`utilidades/linkedin.js`](../src/utilidades/linkedin.js)). Completa nombre, apellido, presentación y cuenta de código solo si están vacíos, y suma las habilidades que coinciden con el catálogo sin distinguir mayúsculas. Después avisa cuántas reconoció. En la raíz del paquete hay un export de ejemplo para probarlo: `linkedin-demo.zip`.

Al enviar, los títulos de habilidades se traducen a códigos y a los teléfonos se les quitan espacios, guiones y paréntesis. Si el envío falla, el captcha se reinicia.

### Registro de organización (`/registro/organizacion`)

| Campo | Obligatorio | Detalle |
|---|---|---|
| Nombre del colectivo | Sí | |
| Descripción | Sí | Texto largo |
| Tipo de colectivo | Sí | Fundación, ONG, asociación barrial o asamblea |
| Ubicación | Sí | Una de las 25 opciones (país o provincia) |
| Captcha | Sí | hCaptcha |
| Acepto los términos | Sí | |

### Funcionamiento común de los formularios de registro

Usan `useForm` de `acceso/auxiliares.js`:

- El error de cada campo aparece al salir de él, y al enviar aparecen todos.
- Si hay errores, se muestra un resumen "Revisá estos campos" y el foco va al primero.
- El botón de envío muestra el estado de carga.
- Si el backend rechaza el alta, aparece su mensaje en un aviso.

## Área de la colaboradora

### Panel (`/panel`)

`obtenerPanel` junta en un solo pedido perfil, postulaciones, colaboraciones, mensajes y proyectos acordes. La pantalla muestra:

- Saludo con el nombre.
- Tres cifras que son enlaces: postulaciones pendientes, proyectos activos y mensajes sin leer.
- `UltimaActividad` con las notificaciones recientes.
- "Proyectos para vos": hasta 3 proyectos abiertos que encajan con sus habilidades. Si no hay, sugiere completar el perfil.

### Postulaciones (`/panel/postulaciones`)

Pestañas Todas, Pendientes, Aceptadas y Rechazadas, filtradas en el cliente. La tabla muestra proyecto, perfil (con la etiqueta "Anónima" si corresponde) y estado. Las aceptadas tienen el botón "Ver en Mis proyectos".

### Mis proyectos (`/panel/proyectos`)

Colaboraciones separadas en "En curso" y "Finalizados". Cada tarjeta muestra el rol que ocupa y estas acciones:

- "Ver proyecto".
- "Desvincularme", con confirmación: es permanente y libera el lugar.
- "Valorar al colectivo" (abre `ValoracionDialog`), o la etiqueta "Valoración enviada" si ya lo hizo.

### Perfil (`/panel/perfil`)

| Campo | Obligatorio | Detalle |
|---|---|---|
| Foto | — | `SubirFoto` (sube al elegir el archivo) o "pegá el enlace a una foto" |
| Sobre vos | Sí | |
| Nombre de fantasía | Sí | |
| Habilidades | Sí, al menos una | `TagPicker` |
| Nombre, apellido, pronombres | No | |
| LinkedIn, sitio web, enlace de foto | No | Tienen que empezar con `http://` o `https://` |
| Cuenta de GitHub o GitLab | Sí | |
| Contactos | — | `ContactosEditor`; reemplazan a todos los guardados |
| Permitir mensajes de organizaciones | — | |

Al guardar (`guardarPerfil`), la respuesta del backend pasa a ser el nuevo estado del formulario y aparece "Cambios guardados.".

## Área de la organización

### Panel (`/org`)

`cargarPanel` (de `organizacion/auxiliares.js`) junta colectivo, proyectos, postulaciones pendientes y conversaciones. La pantalla muestra:

- Cifras: proyectos, postulaciones pendientes y mensajes sin leer.
- Una barra "N postulaciones esperan respuesta" con el botón "Revisar", que lleva al primer proyecto con pendientes.
- `UltimaActividad`.
- Los proyectos abiertos, con su botón "Editar".
- El botón "Nuevo proyecto".

### Mis proyectos (`/org/proyectos`)

Tabla con búsqueda por título y filtro por estado (todos, abiertos o cerrados), resueltos en el cliente. Por cada proyecto:

- Enlace a sus postulaciones ("N pendientes" o "Ver").
- "Editar" y "Equipo".
- "Finalizar", con confirmación. Manda `PATCH /proyectos/:id` con `{ finalizado: true }`.

### Crear y editar proyecto (`/org/proyectos/nuevo`, `/org/proyectos/:id/editar`)

Es la pantalla más grande ([`FormProyecto.js`](../src/paginas/organizacion/FormProyecto.js)). Se divide en `FormProyecto` (carga), `Formulario` (estado y envío) y `PerfilesEditor` (lista de perfiles).

**Datos del proyecto**

| Campo | Obligatorio | Al editar |
|---|---|---|
| Nombre | Sí | Deshabilitado |
| Descripción | Sí | Deshabilitado |
| Enlace al sistema | Sí, `http(s)` | Deshabilitado |
| Enlace para donaciones | No, `http(s)` | Editable |
| Recibe postulaciones hasta | No | Deshabilitado |
| Cierre automático del proyecto | No | Editable |

Los campos deshabilitados al editar muestran la ayuda "Por ahora no se puede modificar después de publicar.", porque el backend no acepta esos cambios.

**Perfiles buscados**: al menos uno. Cada perfil tiene:

- Descripción (obligatoria).
- Habilidades requeridas (obligatorias); las opcionales no pueden repetirlas.
- Compromiso: semanal, mensual o total.
- Cantidad de horas, mayor que 0.
- Habilidades opcionales.
- Modalidad.
- Cupo (opcional).

**Avance por logros** (solo al editar): tabla de logros con descripción, porcentaje (1 a 100) y enlace al código fuente. La barra de avance muestra la suma y se pinta en rojo si supera 100, que el backend rechaza (`ERR-EST-113`). Si el proyecto está finalizado, los logros no se pueden modificar.

**Envío**

- Al crear, manda todo en un `POST /proyectos` y vuelve a `/org/proyectos`.
- Al editar, manda solo lo que cambió, en este orden:
  1. Datos del proyecto.
  2. Perfiles: primero los quitados, después los nuevos y por último los modificados.
  3. Logros: primero los quitados, después los modificados y por último los nuevos.

  Si un pedido falla en el medio, el aviso aclara que los cambios anteriores a ese error ya quedaron guardados.

### Postulaciones de un proyecto (`/org/proyectos/:id/postulaciones`)

Pestañas Pendientes, Aceptadas y Rechazadas, cada una con su contador. La tabla muestra a la persona (foto y enlace a su perfil), el perfil y sus habilidades.

Las pendientes tienen dos acciones:

- **Aceptar**: el botón muestra la carga y deshabilita las demás filas mientras se envía.
- **Rechazar**: pide confirmación primero.

Si el perfil ya está completo, el backend responde `ERR-EST-507` y el mensaje se muestra en el aviso rojo. Esta pantalla tiene un test de integración (ver [PRUEBAS-Y-DESPLIEGUE.md](PRUEBAS-Y-DESPLIEGUE.md)).

### Equipo de un proyecto (`/org/proyectos/:id/equipo`)

Una tarjeta por integrante activo, con su foto, nombre (o "Colaborador anónimo") y el perfil que ocupa. Las acciones son:

- **Contactar**: lleva a `/org/mensajes?persona=…&proyecto=…`. Si la persona bloqueó los mensajes, se muestra "Mensajes deshabilitados".
- **Desvincular** (proyecto activo): con confirmación. Es permanente y libera el cupo.
- **Valorar** (proyecto finalizado): abre `ValoracionDialog`. Si ya se valoró, se muestra la etiqueta "Valoración enviada".

### Buscar colaboradoras (`/org/colaboradoras`)

Listado paginado de 10 por página. Los filtros se resuelven en el backend:

- **Acordes al perfil**: uno de los perfiles de los proyectos abiertos de la organización. Usa el endpoint de colaboradoras acordes y deshabilita los demás filtros.
- **Nombre**: con espera de 300 ms.
- **Habilidad**.
- **Solo quienes aceptan mensajes**.

La tabla muestra persona, habilidades, si acepta mensajes y la acción "Enviar mensaje" (si acepta mensajes y hay un perfil elegido) o "Ver perfil".

### Perfil de una colaboradora (`/org/colaboradoras/:id`)

- Credencial con foto, nombre, pronombres, alias, cantidad de valoraciones, promedio, habilidades, presentación y enlaces.
- Envío de mensajes: un selector "Desde el proyecto" con los proyectos abiertos de la organización. Si la persona bloqueó los mensajes, se muestra un aviso en su lugar.
- Contactos privados: solo se muestran si la persona colabora con la organización. Si no, el backend responde 403 y la sección no aparece.
- Valoraciones recibidas, con fecha y puntaje.

### Perfil de la organización (`/org/perfil`)

| Campo | Obligatorio | Detalle |
|---|---|---|
| Logo | — | `SubirFoto` cuadrado |
| Descripción | Sí | |
| Nombre | Sí | |
| Tipo | — | Selector |
| Ubicación | — | Selector; "Sin indicar" solo aparece si todavía no eligió ninguna |
| Una red por cada tipo de `REDES_SOCIALES` | No | Instagram, Facebook, LinkedIn, GitHub, X, YouTube, TikTok; `http(s)` |

La "Zona de riesgo" permite eliminar la cuenta del colectivo. El diálogo de confirmación exige escribir el nombre exacto del colectivo. Si se confirma, llama a `darDeBajaColectivo`, cierra la sesión y vuelve al inicio.

## Área compartida

### Mensajes (`/panel/mensajes`, `/org/mensajes`)

Un mismo componente para los dos roles, que recibe `rol` por props. Las conversaciones se arman en el front a partir de la lista plana de mensajes: se agrupan por colectivo, persona y proyecto (ver [DATOS-Y-API.md](DATOS-Y-API.md#mensajesjs)).

**Lista de conversaciones**

- Filtros:
  - por nombre;
  - por proyecto;
  - por relación, que para la organización es "Se postuló" o "La contacté" y para la colaboradora "Me postulé" o "Me contactaron".
- Cada fila muestra la foto con una flecha ↗ o ↘ según quién empezó, la hora, el último mensaje y la cantidad de no leídos.

**Conversación**

- Cabecera con el nombre de la otra parte. Al tocarlo se abre su ficha, con un enlace a su perfil completo.
- Al abrir una conversación con mensajes nuevos, se marca como leída y se emite `cav-mensajes-actualizados` para que la barra superior actualice el contador.
- Enter envía y Shift+Enter agrega un salto de línea.
- El mensaje enviado aparece al instante y la conversación sube arriba, sin volver a pedir la lista.

**Borrador**: si la organización llega con `?persona=…&proyecto=…` y todavía no hay conversación, se arma una vacía y se pone primera.

**Restricciones**: la colaboradora solo puede responder conversaciones que inició un colectivo. Una conversación queda bloqueada si la persona no acepta mensajes.

**Diseño en celular** (hasta 800 px): la lista y la conversación se alternan, con un botón "volver".

## Área de administración

Se entra con una cuenta que tenga el rol `admin` en Keycloak (ver [SESION.md](SESION.md#roles)).

### Panel (`/admin`)

- Cifras: denuncias pendientes, problemas nuevos y, si llegan las estadísticas, colectivos, proyectos y personas.
- Dos listas de hasta 5 elementos: "Denuncias por revisar" y "Problemas reportados".

### Denuncias (`/admin/denuncias`, `/admin/denuncias/:id`)

**Listado**

- Pestañas por estado: pendiente, en revisión, resuelta y descartada. Empieza en pendiente.
- Con `?colectivo=<id>` muestra solo las de ese colectivo.
- Cada fila tiene fecha, colectivo, descripción y "Revisar".

**Detalle**

- Muestra la descripción, el colectivo, el proyecto y quién denunció, con sus contactos.
- Botones para cambiar el estado. Se puede pasar a cualquier estado salvo el actual y salvo volver a pendiente.
- "Dar de baja al colectivo", con confirmación. Si la denuncia estaba abierta, también la marca como resuelta. Si el colectivo ya está dado de baja, se muestra un aviso en su lugar.

### Problemas (`/admin/problemas`)

Reportes enviados desde `/reportar`, con pestañas por estado. Las transiciones permitidas son:

| Estado actual | Acciones |
|---|---|
| Nuevo | "Lo estoy mirando" o "Resuelto" |
| En revisión | "Resuelto" |
| Resuelto | "Reabrir" |

La tabla incluye la pantalla donde pasó, como enlace, y el correo, como enlace `mailto:`.

### Colectivos, proyectos y personas

| Pantalla | Qué permite |
|---|---|
| `/admin/colectivos` | Listado paginado con cantidad de denuncias (enlace al listado filtrado) y "Dar de baja" con confirmación. "Ver dados de baja" cambia a la lista de colectivos dados de baja, con su fecha. |
| `/admin/proyectos` | Listado paginado con búsqueda, enlace al proyecto y a su colectivo, estado y avance. Es solo de consulta. |
| `/admin/colaboradoras` | Listado paginado con búsqueda y "Eliminar cuenta" con confirmación. El backend anonimiza los datos. |
| `/admin/colaboradoras/:id` | Credencial y valoraciones de la persona, con el mismo diseño que el perfil que ve una organización. |

## Pantallas de sistema

| Pantalla | Qué muestra |
|---|---|
| `NoEncontrado` | "404", código `ERR-CSR-001` (o el que mande el backend), mensaje y botones "Volver al inicio" y "Ver proyectos". |
| `SinPermiso` | "403", código `ERR-PER-001` y un botón para ir al panel propio o a ingresar. |

## Auxiliares por área

| Archivo | Exporta | Uso |
|---|---|---|
| `acceso/auxiliares.js` | `useForm(validar, alEnviar)` | Estado de un formulario: errores al salir de cada campo, envío, carga y error del backend |
| | `Resumen` | Aviso "Revisá estos campos" con la lista de errores |
| | `MAIL` | Expresión regular de correo |
| `organizacion/auxiliares.js` | `cargarPanel(colectivoId)` | Datos del panel de la organización |
| | `obtenerMiProyecto(proyectoId, colectivoId)` | Trae un proyecto y responde como un 404 (`ERR-NOT-108`) si es de otro colectivo |
| | `esNoEncontrado(error)` | Indica si un error es un 404 |
| `admin/auxiliares.js` | `EstadoTag` | Etiqueta de estado de denuncias y reportes, con `data-grupo` para las mejoras de accesibilidad |
| | `PantallaCargando`, `PantallaDeError` | Estados comunes de carga y error |

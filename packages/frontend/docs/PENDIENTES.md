# Pendientes y problemas conocidos

Relevamiento del estado del frontend a diciembre de 2026. Las pantallas marcan con `PENDIENTE (backend)` o `PENDIENTE (front)`, en su comentario de cabecera, lo que todavía no está resuelto.

## Funcionalidad que depende del backend

| Pantalla | Falta | Motivo |
|---|---|---|
| `Inicio` | Pedir solo los proyectos abiertos | Pide los 20 más nuevos y filtra los abiertos en el front, así que puede mostrar menos de 3 aunque haya más abiertos |
| `Colectivos` | Filtros (nombre, tipo, ubicación, causa) y orden | El endpoint no los ofrece |
| `DetalleColectivo` | Causas del colectivo | El modelo no tiene causas (el adaptador devuelve siempre una lista vacía) |
| `PostulacionesCol` | Retirar una postulación | No existe `DELETE /postulaciones/:id` |
| `FormProyecto` | Editar nombre, descripción, enlace al sistema, fecha límite y cierre de búsqueda después de publicar | `PATCH /proyectos/:id` solo acepta `finalizado`, `fechaCierre` y `urlDonaciones` |
| `ProyectosOrg` | Borrar un proyecto | No existe el endpoint |
| `PerfilCol` | Importar desde LinkedIn y cambiar el correo de la cuenta | La importación existe solo en el registro. El correo lo administra Keycloak. |
| `PerfilColaboradora` | Logros de la persona y nombre del colectivo que escribió cada valoración | El backend no los devuelve |
| `PerfilColaboradoraAdm` | Contactos privados | El backend no se los da a la administración |
| `DenunciaAdm` | Suspensión temporal y reactivación de un colectivo | Solo existe la baja |
| `ProyectosAdm` | Acciones administrativas sobre proyectos | Es solo de consulta |

## Errores conocidos

| Dónde | Problema | Efecto |
|---|---|---|
| `paginas/acceso/Ingresar.js` | Ignora el parámetro `?volver=` que agrega `Privada` | Después de iniciar sesión, la persona termina en su panel y no en la pantalla que había pedido |
| `contexto/Auth.js:58`, `utilidades/linkedin.js` | Quedaron `console.log` de depuración | Muestran en la consola del navegador los datos de la cuenta y del export de LinkedIn |

## Código sin uso

| Elemento | Detalle |
|---|---|
| `hooks/useLoading` | Espera simulada del prototipo. Se conserva a propósito. |
| `entrar()` en `contexto/Auth.js` | Ninguna pantalla la llama. Se conserva porque `Ingresar` debería usarla (ver [Ingresar y comprobar perfil](#ingresar-y-comprobar-perfil)). |
| `lodash` | Está en `package.json`, pero nada la importa. Se usaba en el registro (`snakeCase`) para pasar títulos de habilidades a códigos, hasta que se reemplazó por el catálogo del backend. Sacarla requiere `npm install` para actualizar el lockfile. |

## Desvíos de las convenciones

- **Dependencias entre componentes del mismo nivel.** `atomos/Stat` usa `atomos/Icon`, `moleculas/Skeletons` usa `moleculas/Grid` y `atomos/Button` usa `atomos/Spinner`. No rompen la regla de no importar niveles superiores, pero el `LEEME.md` de cada nivel dice que no dependen de otros componentes del mismo nivel. Las salidas posibles son pasar `Stat` a molécula, pasar `Grid` a átomo (es una lista sin dependencias) y dejar asentado que un átomo puede usar `Icon` y `Spinner`.
- **Colores escritos a mano.** Solo quedan en la pantalla de carga de `index.html` (se dibuja antes de que carguen las variables) y en las máscaras, donde importa la opacidad y no el color (ver [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md)). `public/favicon.svg` tiene su propio color.

## Ingresar y comprobar perfil

`Ingresar.js` y `ComprobarPerfil.js` no siguen la estructura de las demás pantallas: no tienen comentario de cabecera completo, usan HTML sin los átomos y `ComprobarPerfil` pide `/auth/estado` con `fetch` en lugar de pasar por `api/`.

- **`Ingresar`** es un cambio chico: sumar la cabecera, llamar a `entrar()` del contexto en lugar de usar `keycloak` directo, armar la pantalla con `Text`, `Spinner` y `sh.page`, y respetar `?volver=`.
- **`ComprobarPerfil`** es un cambio chico a mediano. Su pedido duplica el de `cargarEstadoPerfil` en `Auth.js`: podría usar `recargarPerfil()` o una función nueva en `api/auth.js` con el cliente de Axios. Con `usePedido`, `Alert` con botón de reintentar y `Navigate` queda igual que el resto. También podría mandar a la administración a `/admin` y respetar `?volver=`. El costo está en la prueba `PostulacionesOrg.test.js`, que reemplaza el `fetch` global para `/auth/estado`: si el pedido pasa a Axios, el mock de `api.get` tiene que atender esa ruta.

## Rendimiento

El bundle principal pesa unos 690 KB (216 KB con gzip), porque todas las pantallas se cargan juntas. Cargar con `React.lazy` las áreas privadas (colaboradora, organización y administración) lo reduciría para quien solo visita las páginas públicas.

## Archivos sueltos en el paquete

| Archivo | Estado |
|---|---|
| `packages/frontend/linkedin-demo.zip` | Export de LinkedIn de ejemplo para probar la importación a mano |

# Documentación del frontend

Documentación técnica del paquete `packages/frontend`: la interfaz web de Código a Voluntad. Describe cómo está construido, qué hace cada parte y en qué estado está cada funcionalidad a diciembre de 2026.

Para levantarlo en una máquina, ver el [README del paquete](../README.md) y el [README de la raíz](../../../README.md).

## Resumen

| Aspecto | Decisión |
|---|---|
| Lenguaje y UI | JavaScript (archivos `.js` con JSX), React 19 |
| Herramienta de build | Vite 5 |
| Ruteo | react-router-dom 7, con `BrowserRouter` |
| HTTP | Axios, con una sola instancia en `src/api/cliente.js` |
| Sesión | Keycloak (keycloak-js 26, flujo Authorization Code con PKCE) |
| Estilos | CSS Modules y variables CSS globales; sin frameworks de CSS |
| Fuentes | Archivo (variable), IBM Plex Mono e IBM Plex Sans, servidas desde `@fontsource` |
| Pruebas | Vitest, jsdom y Testing Library |
| Producción | Se compila dentro de la imagen de nginx y se sirve como archivos estáticos |

El front no guarda datos propios: todo lo que muestra sale del backend a través de `src/api/`. Las excepciones son textos fijos de la interfaz (preguntas frecuentes, motivos de denuncia) y la elección de mejoras de accesibilidad, que vive en `localStorage` y, con sesión, también en la cuenta.

## Índice

| Documento | Contenido |
|---|---|
| [ARQUITECTURA.md](ARQUITECTURA.md) | Estructura de carpetas, niveles de componentes, arranque de la aplicación, convenciones de código y de CSS |
| [PANTALLAS.md](PANTALLAS.md) | Tabla de rutas, protección por rol, plantilla común y descripción de cada una de las 41 rutas |
| [DATOS-Y-API.md](DATOS-Y-API.md) | Cliente HTTP, cada módulo de `src/api/` con sus endpoints y adaptadores, manejo de errores, hooks y flujo de fotos |
| [SESION.md](SESION.md) | Integración con Keycloak, estado de la sesión, roles y protección de rutas |
| [SISTEMA-DE-DISENO.md](SISTEMA-DE-DISENO.md) | Variables de diseño (paleta, roles de color, tipografía, espaciado) y catálogo de átomos, moléculas y organismos |
| [ACCESIBILIDAD.md](ACCESIBILIDAD.md) | Criterios aplicados, mejoras opcionales y cómo se guardan |
| [PRUEBAS-Y-DESPLIEGUE.md](PRUEBAS-Y-DESPLIEGUE.md) | Tests, variables de entorno, build y cómo se sirve en producción |

Además, cada carpeta de `src/` tiene un `LEEME.md` corto, y cada pantalla empieza con un comentario que indica su ruta, quién la ve y de qué endpoints salen sus datos.

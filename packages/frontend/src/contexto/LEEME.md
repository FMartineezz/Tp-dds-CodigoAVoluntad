# contexto/ · Contexto

Estado global de la aplicación:

- `Auth.js`: sesión de Keycloak, rol (`col`, `org` o `adm`) e id de la cuenta. Exporta `AuthProvider`, `useAuth` y `Privada`, que protege rutas por rol.
- `Accesibilidad.js`: mejoras de accesibilidad activas, guardadas en `localStorage`. Exporta `AccesibilidadProvider` y `useAccesibilidad`.

Detalle en `docs/SESION.md` y `docs/ACCESIBILIDAD.md`.

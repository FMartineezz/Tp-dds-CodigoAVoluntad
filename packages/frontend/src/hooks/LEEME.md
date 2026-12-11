# hooks/ · Hooks

Lógica reutilizable sin interfaz, exportada desde `index.js`:

| Hook | Para qué |
|---|---|
| `usePedido` | Pide algo al backend y expone `cargando`, `datos` y `error` |
| `useDemorado` | Espera a que se deje de escribir (buscadores) |
| `useDisclosure` | Paneles desplegables que se cierran con Escape o con un clic afuera |
| `useNotificaciones` | Notificaciones de la cuenta según el rol |
| `usePreferenciasDeLaCuenta` | Aplica las mejoras de accesibilidad guardadas en la cuenta al iniciar sesión |
| `useConteo` | Anima una cifra de 0 al valor final |
| `useFichaPegajosa` | Columna fija que termina alineada con la otra |
| `useLoading` | Espera simulada del prototipo (sin uso) |

Detalle en `docs/DATOS-Y-API.md`.

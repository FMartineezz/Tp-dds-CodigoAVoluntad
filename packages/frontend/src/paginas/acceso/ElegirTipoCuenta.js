/**
 * PANTALLA ElegirTipoCuenta
 * Ruta: /registro   ·   Quién la ve: Sin sesión
 * Qué muestra: Dos «puertas» a pantalla completa: colaboradora u organización.
 * Para modificarla: una opción más = otra <Link className={s.puerta}> en el contenedor .puertas.
 *
 * ANATOMÍA DE ESTE ARCHIVO:
 *   1. LO QUE SE DIBUJA: es una pantalla «tonta»: no guarda datos ni reacciona a
 *      nada propio. Solo dibuja dos enlaces grandes; cada uno lleva a un
 *      formulario de registro distinto (el clic lo resuelve el <Link>).
 */

// ───── Imports ─────
import { Link } from 'react-router-dom'; // <Link>: enlace interno que no recarga la página
import { Heading, Icon, Text } from '../../atomos';
import estilos from './Registro.module.css'; // estilos propios de esta pantalla (s.algo)

/* variante "puertas": dos mitades a pantalla completa, una clara y otra en tinta */
export default function ElegirTipoCuenta() {
  // ───── 4. LO QUE SE DIBUJA ─────
  return (
    // BLOQUE: contenedor — reparte la pantalla en dos mitades (las «puertas»)
    <div className={estilos.puertas}>
      {/* BLOQUE: puerta 1 (clara) — lleva al registro de colaboradora */}
      {/* `${...} ${...}` es una plantilla de texto: junta dos clases CSS (ver
         packages/frontend/docs/GLOSARIO.md → Plantillas de texto) */}
      <Link to="/registro/colaboradora" className={`${estilos.puerta} ${estilos.claro}`}>
        <div className={estilos.contenido}>
          <span className={estilos.opcion}>Opción 1</span>
          <Heading level={1} size="display" className={estilos.titulo}>
            Quiero<br />colaborar
          </Heading>
          <Text variant="prose">
            Tengo oficio en tecnología y quiero ponerlo al servicio de un proyecto.
          </Text>
          <span className={estilos.continuar}>Soy colaboradora <Icon name="flecha-izq" size={16} /></span>
        </div>
      </Link>

      {/* BLOQUE: puerta 2 (oscura, «en tinta») — lleva al registro de organización */}
      <Link to="/registro/organizacion" className={`${estilos.puerta} ${estilos.oscuro}`}>
        <div className={estilos.contenido}>
          <span className={estilos.opcion}>Opción 2</span>
          {/* as="p": se ve como título pero no es otro <h1>; el único h1 es el de la puerta 1 */}
          <Heading as="p" size="display" className={estilos.titulo}>
            Somos una<br />organización
          </Heading>
          <Text variant="prose">
            Representamos a un colectivo y necesitamos tecnología para una causa.
          </Text>
          <span className={estilos.continuar}>Registrar colectivo <Icon name="flecha-izq" size={16} /></span>
        </div>
      </Link>
    </div>
  );
}

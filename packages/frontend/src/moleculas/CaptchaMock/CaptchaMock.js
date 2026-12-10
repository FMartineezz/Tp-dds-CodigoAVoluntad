/**
 * hCaptcha SIMULADO (casilla «No soy un robot»).
 *
 * USO: ok, onChange, error.
 * SI LO CAMBIÁS O SACÁS: Es un reemplazo de maqueta: en producción se cambia por el widget real de hCaptcha.
 */
import { Checkbox } from "../../atomos";
import estilos from "./CaptchaMock.module.css";

export function CaptchaMock({ ok, onChange, error }) {
  return (
    <div className={estilos.captcha}>
      <Checkbox checked={ok} onChange={(evento) => onChange(evento.target.checked)}>
        No soy un robot
      </Checkbox>
      <small>Verificación hCaptcha (simulada)</small>
      {error && <p className={estilos.error}>{error}</p>}
    </div>
  );
}

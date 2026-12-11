import { forwardRef } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import s from "./Captcha.module.css";

// Widget de hCaptcha. `onChange` recibe el token, o '' si expiró o falló.
// Con el ref se puede reiniciar (resetCaptcha) cuando el envío sale mal
export const Captcha = forwardRef(function Captcha({ onChange, error }, ref) {
  return (
    <div className={s.captcha} data-field-control-invalid={error ? "true" : undefined}>
      <HCaptcha
        ref={ref}
        sitekey={import.meta.env.VITE_HCAPTCHA_SITEKEY}
        languageOverride="es"
        onVerify={(token) => onChange(token)}
        onExpire={() => onChange("")}
        onError={() => onChange("")}
      />
      {error && <p className={s.error} data-field-error="">{error}</p>}
    </div>
  );
});

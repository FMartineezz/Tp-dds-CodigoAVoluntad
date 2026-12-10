/**
 * Campo de contraseña con casilla «Mostrar contraseña».
 *
 * USO: Recibe las mismas props que Field.
 * SI LO CAMBIÁS O SACÁS: —
 */
import { useState } from 'react';
import { Checkbox, Field } from '../../atomos';
import estilos from './PasswordField.module.css';

export function PasswordField(props) {
  const [ver, setVer] = useState(false);
  return (
    <div className={estilos.field}>
      <Field {...props} type={ver ? 'text' : 'password'} />
      <Checkbox checked={ver} onChange={(evento) => setVer(evento.target.checked)}>Mostrar contraseña</Checkbox>
    </div>
  );
}

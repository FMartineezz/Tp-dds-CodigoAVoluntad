/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
/**
- Editor de medios de contacto internos (correo, WhatsApp, SMS).
 *
- USO: value=[[tipo, dato]], onChange, accion (opcional: algo para poner a la derecha del título,
-      ej. un checkbox).
- SI LO CAMBIÁS O SACÁS: Los medios NO se muestran públicamente: solo al aceptar una postulación.
 *
- CÓMO AGREGAR UN HERMANO / EXTENDERLO:
-   Tipo nuevo (ej. Telegram): agregá un <option> al select de este archivo.
 */
import { useState } from "react";
import { Button, Field, Icon } from "../../atomos";
import estilos from "./ContactosEditor.module.css";

export function ContactosEditor({ value, onChange, accion }) {
  const [tipo, setTipo] = useState("Correo");
  const [val, setVal] = useState("");
  const agregar = () => {
    if (!val.trim()) return;
    onChange([...value, [tipo, val.trim()]]);
    setVal("");
  };
  return (
    <div className={estilos.contactos}>
      <div className={estilos.cabecera}>
        <span className={estilos.titulo}>
          Medios de contacto <span className={estilos.hint}>(opcional, no se muestran públicamente)</span>
        </span>
        {accion}
      </div>
      {value.length > 0 && (
        <ul className={estilos.lista}>
          {value.map(([tipoContacto, valorContacto], indice) => (
            <li key={indice}>
              <b>{tipoContacto}</b>
              <span>{valorContacto}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, posicion) => posicion !== indice))}
                aria-label={`Quitar ${tipoContacto} ${valorContacto}`}
              >
                <Icon name="x" size={10} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={estilos.agregar}>
        <Field as="select" label="Tipo" value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
          <option>Correo</option>
          <option>WhatsApp</option>
          <option>SMS</option>
        </Field>
        <Field
          label="Dato de contacto"
          placeholder={
            tipo === "Correo" ? "nombre@correo.org" : "1127891234 (10 dígitos, sin 0 ni 15)"
          }
          value={val}
          onChange={(evento) => setVal(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === "Enter") {
              evento.preventDefault();
              agregar();
            }
          }}
        />
        <Button type="button" variant="secondary" onClick={agregar}>
          Agregar
        </Button>
      </div>
    </div>
  );
}

/* ValoracionDialog: ver Dialogos explicado en PostularDialog.js. */
import { useState, useEffect } from 'react';
import { Field, Text } from '../../atomos';
import { ConfirmDialog } from '../../moleculas';
import estilos from './Dialogos.module.css';

// `loading` (opcional): true mientras se envía la valoración (el botón muestra «cargando»).
export function ValoracionDialog({ open, nombre, loading = false, onCancel, onConfirm }) {
  const [puntaje, setPuntaje] = useState(5);
  const [texto, setTexto] = useState('');
  useEffect(() => { if (open) { setPuntaje(5); setTexto(''); } }, [open]);
  return (
    <ConfirmDialog open={open} title={`Valorar a ${nombre}`} confirmLabel="Publicar valoración" loading={loading} onCancel={onCancel} onConfirm={() => onConfirm({ puntaje, texto })}>
      <div className={estilos.form}>
        <Field as="select" label="Puntaje" value={puntaje} onChange={(evento) => setPuntaje(Number(evento.target.value))}>
          {[5, 4, 3, 2, 1].map((numero) => <option key={numero} value={numero}>{numero} de 5</option>)}
        </Field>
        <Field as="textarea" label="Comentario breve" optional placeholder="Contá cómo fue trabajar juntas…" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
        <Text variant="small">La valoración queda visible en el historial público de ambas partes.</Text>
      </div>
    </ConfirmDialog>
  );
}

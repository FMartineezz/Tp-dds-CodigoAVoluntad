/* eslint-disable react/react-in-jsx-scope */
/**
 * AUXILIARES de las pantallas de registro: constantes y funciones que usan varias
 * pantallas de esta carpeta.
 * Si cambiás algo acá, cambia en todas las pantallas que lo importan.
 *
 * ANATOMÍA DE ESTE ARCHIVO:
 *   1. useForm: manejo de validación de un formulario (errores al salir del campo,
 *      resumen al enviar y envío al backend con el error que devuelva).
 *   2. Resumen: el aviso rojo con la lista de errores al enviar.
 */

// ───── Imports ─────
import { useState } from 'react';
import { Alert } from '../../moleculas';
import { mensajeDeError } from '../../api/errores.js';
import { llevarAlPrimerError } from '../../utilidades/llevarAlPrimerError.js';

// ───── 1. useForm ─────
// Hook que maneja la validación de un formulario de registro. Quién lo usa:
// RegistroColaboradora y RegistroOrganizacion.
//
// Cómo funciona la validación (dos momentos):
//   a) AL SALIR DEL CAMPO (onBlur): el campo se anota como "tocado" y, desde ese
//      momento, se le muestra su error (si lo tiene). Así no se retan campos
//      que la persona todavía no llegó a completar.
//   b) AL ENVIAR: se marca `intento`. Desde ahí se muestran los errores de TODOS los
//      campos (aunque nunca se hayan tocado) y el <Resumen> arriba del formulario.
//
// Parámetro `validar`: función que recibe los valores del formulario y devuelve un
// objeto con un mensaje por campo inválido, ej. { mail: 'Ingresá un correo válido.' }.
// Un objeto vacío {} significa "todo bien".
// Parámetro `alEnviar`: función `async` q recibe los valores y hace el pedido al back.
// Si el back responde con error (ej. 409 "Ya existe un colectivo con ese nombre"), su
// mensaje queda en `errorDelBackend`.
//
// Devuelve: { blur, enviar, errores, cargando, listo, intento, errorDelBackend, todos }.
// Si se cambia: cambia el comportamiento de ambos formularios de registro.
export function useForm(validar, alEnviar) {
  // ───── 1. DATOS Y ESTADO ─────

  // Campos que la persona ya "tocó" (entró y salió), ej. { mail: true }.
  // Empieza vacío; lo cambia alSalirDelCampo.
  const [tocados, setTocados] = useState({});

  // true desde la primera vez que se aprieta "Crear cuenta". Una vez true, se muestran
  // todos los errores. Lo cambia `enviar`.
  const [intento, setIntento] = useState(false);

  // true mientras se espera al back (el botón muestra "cargando")
  // Lo cambia `enviar`.
  const [cargando, setCargando] = useState(false);

  // true cuando el "envío" terminó bien (la pantalla muestra "Cuenta creada").
  // Lo cambia `enviar`.
  const [listo, setListo] = useState(false);

  // Mensaje de error que devolvió el backend al enviar ('' = ninguno). Lo cambia `enviar`.
  const [errorDelBackend, setErrorDelBackend] = useState('');

  // ───── 2. CÁLCULOS ─────

  // Devuelve solo los errores que corresponde MOSTRAR ahora: todos si ya se intentó
  // enviar; si no, solo los de campos "tocados". Se llama en cada dibujado de la pantalla.
  function erroresVisibles(valores) {
    const todosLosErrores = validar(valores);
    const visibles = {};
    Object.keys(todosLosErrores).forEach((campo) => {
      if (intento || tocados[campo]) {
        visibles[campo] = todosLosErrores[campo];
      }
    });
    return visibles;
  }

  // ───── 3. ACCIONES ─────

  // Se usa como onBlur de un campo: `blur('mail')` devuelve la función que se ejecuta
  // cuando la persona sale de ese campo y lo anota como "tocado".
  // Son dos funciones anidadas: la de afuera recibe el nombre del campo y la de adentro
  // es el manejador real.
  function alSalirDelCampo(campo) {
    return function () {
      // `...previos` copia lo que ya había y `[campo]: true` agrega/pisa ese campo. React exige copiar, no modificar.
      setTocados((previos) => ({ ...previos, [campo]: true }));
    };
  }
  // Se usa como onSubmit del formulario: `enviar(valores)` devuelve el manejador
  // que corre al apretar "Crear cuenta". Si hay errores corta y no "llama a la API".
  function alEnviarFormulario(valores) {
    return function (evento) {
      evento.preventDefault(); // evita que el navegador recargue la página
      setIntento(true); // desde ahora se muestran todos los errores
      setListo(false); // oculta un "Cuenta creada" anterior

      const hayErrores = Object.keys(validar(valores)).length > 0;
      if (hayErrores) {
        llevarAlPrimerError(evento.currentTarget);
        return;
      }

      setCargando(true);
      setErrorDelBackend('');

      // Espera al back: `.then` si salió bien, `.catch` si respondió con error y `.finally` al final
      alEnviar(valores)
        .then(() => setListo(true))
        .catch((error) => setErrorDelBackend(mensajeDeError(error)))
        .finally(() => setCargando(false));
    };
  }

  // Lo que el hook le entrega a la pantalla. `todos` es la función de validación completa.
  return {
    blur: alSalirDelCampo,
    enviar: alEnviarFormulario,
    errores: erroresVisibles,
    cargando,
    listo,
    intento,
    errorDelBackend,
    todos: validar,
  };
}

// ───── 2. Resumen ─────
// Aviso rojo "Revisá estos campos" con todos los mensajes de error juntos.
// Props: `errores` (objeto campo → mensaje) y `mostrar` (true recién después de intentar enviar).
// Quién la usa: ambos registros. Si se cambia: cambia el aviso de resumen de los dos.
export function Resumen({ errores, mostrar }) {
  // Object.values(...) junta solo los mensajes (sin los nombres de campo) en un array
  const mensajes = Object.values(errores);

  // No se muestra nada si todavía no se intentó enviar o si no hay errores.
  // Devolver null en un componente significa "no dibujes nada".
  if (!mostrar || mensajes.length === 0) {
    return null;
  }
  // .join(' ') une los mensajes en un solo texto, separados por un espacio
  return (
    <Alert kind="error" title="Revisá estos campos">
      {mensajes.join(" ")}
    </Alert>
  );
}



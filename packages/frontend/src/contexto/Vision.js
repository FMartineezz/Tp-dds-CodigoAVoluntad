/* eslint-disable react/react-in-jsx-scope */
/**
 * Perfil de visión del usuario (independiente de las mejoras de accesibilidad base).
 *
 * USO: useVision() → { vision, setVision, perfiles }.
 * Aplica <html data-vision="estandar|protanopia|deuteranopia|tritanopia"> y persiste
 * la elección en localStorage bajo la clave 'cav-vision'.
 */
import { createContext, useContext, useEffect, useState } from 'react';

export const CLAVE_VISION = 'cav-vision';
export const PERFIL_VISION_INICIAL = 'estandar';

export const PERFILES_VISION = [
  { id: 'estandar', nombre: 'Estándar', descripcion: 'Paleta original de la aplicación' },
  { id: 'protanopia', nombre: 'Protanopía', descripcion: 'Paleta adaptada para rojo-verde' },
  { id: 'deuteranopia', nombre: 'Deuteranopía', descripcion: 'Paleta adaptada para rojo-verde' },
  { id: 'tritanopia', nombre: 'Tritanopía', descripcion: 'Paleta adaptada para azul-amarillo' },
];

const IDS_VALIDOS = new Set(PERFILES_VISION.map((perfil) => perfil.id));

function leerPerfilGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_VISION);
    return guardado && IDS_VALIDOS.has(guardado) ? guardado : PERFIL_VISION_INICIAL;
  } catch {
    return PERFIL_VISION_INICIAL;
  }
}

function aplicarEnDocumento(perfil) {
  document.documentElement.dataset.vision = perfil;
  // Limpia el atributo legado del antiguo interruptor «Modo daltónico» si existiera.
  delete document.documentElement.dataset.theme;
}

const VisionCtx = createContext(null);

export function VisionProvider({ children }) {
  const [vision, setVisionEstado] = useState(() => {
    const inicial = leerPerfilGuardado();
    aplicarEnDocumento(inicial);
    return inicial;
  });

  useEffect(() => {
    aplicarEnDocumento(vision);
    try {
      localStorage.setItem(CLAVE_VISION, vision);
    } catch {
      /* sin storage */
    }
  }, [vision]);

  const setVision = (nuevoPerfil) => {
    if (IDS_VALIDOS.has(nuevoPerfil)) {
      setVisionEstado(nuevoPerfil);
    }
  };

  return (
    <VisionCtx.Provider value={{ vision, setVision, perfiles: PERFILES_VISION }}>
      {children}
    </VisionCtx.Provider>
  );
}

export function useVision() {
  const ctx = useContext(VisionCtx);
  if (!ctx) {
    throw new Error('useVision debe usarse dentro de <VisionProvider>');
  }
  return ctx;
}

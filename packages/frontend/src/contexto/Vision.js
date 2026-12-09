/* eslint-disable react/react-in-jsx-scope */
/**
 * Perfil de visión (simulación SVG) y refuerzo visual no cromático (Patrones y etiquetas).
 *
 * USO: useVision() → { vision, setVision, patron, setPatron, togglePatron, perfiles }.
 *
 * Aplica dos atributos independientes en <html>:
 *   · data-vision="estandar|protanopia|deuteranopia|tritanopia" (persistido en 'cav-vision')
 *   · data-patron="true|false" (activo por defecto, persistido en 'cav-patron')
 *
 * Arquitectura extensible: cada condición tiene su propia entrada y su propio `filtroId`
 * (sin reutilizar la matriz de protanopía). Los perfiles con `disponible: false` se muestran
 * en el menú marcados como pendientes hasta contar con su matriz específica.
 */
import { createContext, useContext, useEffect, useState } from 'react';

export const CLAVE_VISION = 'cav-vision';
export const CLAVE_PATRON = 'cav-patron';
export const PERFIL_VISION_INICIAL = 'estandar';
export const PATRON_INICIAL = true;

export const PERFILES_VISION = [
  {
    id: 'estandar',
    nombre: 'Estándar',
    descripcion: 'Apariencia original sin filtro de simulación',
    disponible: true,
    filtroId: null,
  },
  {
    id: 'protanopia',
    nombre: 'Protanopía',
    descripcion: 'Simulación sin conos rojos (Machado, 2009)',
    disponible: true,
    filtroId: 'vision-protanopia',
  },
  {
    id: 'deuteranopia',
    nombre: 'Deuteranopía',
    descripcion: 'Simulación propia pendiente',
    disponible: false,
    filtroId: null,
  },
  {
    id: 'tritanopia',
    nombre: 'Tritanopía',
    descripcion: 'Simulación propia pendiente',
    disponible: false,
    filtroId: null,
  },
];

const IDS_DISPONIBLES = new Set(
  PERFILES_VISION.filter((perfil) => perfil.disponible).map((perfil) => perfil.id)
);

function leerPerfilGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_VISION);
    return guardado && IDS_DISPONIBLES.has(guardado) ? guardado : PERFIL_VISION_INICIAL;
  } catch {
    return PERFIL_VISION_INICIAL;
  }
}

function leerPatronGuardado() {
  try {
    const guardado = localStorage.getItem(CLAVE_PATRON);
    if (guardado === 'false') return false;
    if (guardado === 'true') return true;
    return PATRON_INICIAL;
  } catch {
    return PATRON_INICIAL;
  }
}

function aplicarEnDocumento(perfil, patron) {
  document.documentElement.dataset.vision = perfil;
  document.documentElement.dataset.patron = patron ? 'true' : 'false';
  delete document.documentElement.dataset.theme;
}

const VisionCtx = createContext(null);

export function VisionProvider({ children }) {
  const [vision, setVisionEstado] = useState(() => leerPerfilGuardado());
  const [patron, setPatronEstado] = useState(() => leerPatronGuardado());

  // Sincronización inmediata en <html> antes de pintar y al cambiar estado.
  aplicarEnDocumento(vision, patron);

  useEffect(() => {
    aplicarEnDocumento(vision, patron);
    try {
      localStorage.setItem(CLAVE_VISION, vision);
    } catch {
      /* sin storage */
    }
  }, [vision, patron]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_PATRON, patron ? 'true' : 'false');
    } catch {
      /* sin storage */
    }
  }, [patron]);

  const setVision = (nuevoPerfil) => {
    if (IDS_DISPONIBLES.has(nuevoPerfil)) {
      setVisionEstado(nuevoPerfil);
    }
  };

  const setPatron = (activo) => {
    setPatronEstado(Boolean(activo));
  };

  const togglePatron = () => {
    setPatronEstado((activo) => !activo);
  };

  return (
    <VisionCtx.Provider
      value={{
        vision,
        setVision,
        patron,
        setPatron,
        togglePatron,
        perfiles: PERFILES_VISION,
      }}
    >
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

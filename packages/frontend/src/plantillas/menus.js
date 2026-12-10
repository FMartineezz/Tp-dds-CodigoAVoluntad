export const MENUS = {
  null: [
    ["/proyectos", "Proyectos"],
    ["/colectivos", "Colectivos"],
    ["/como-funciona", "Cómo funciona"],
  ],
  col: [
    ["/panel", "Mi panel", true],
    ["/proyectos", "Proyectos"],
    ["/panel/postulaciones", "Postulaciones"],
    ["/panel/mensajes", "Mensajes"],
  ],
  org: [
    ["/org", "Panel", true],
    ["/org/proyectos", "Mis proyectos"],
    ["/org/colaboradoras", "Colaboradores"],
    ["/org/mensajes", "Mensajes"],
  ],
  adm: [
    ["/admin", "Panel", true],
    ["/admin/denuncias", "Denuncias"],
    ["/admin/problemas", "Problemas"],
    ["/admin/colectivos", "Colectivos"],
    ["/admin/proyectos", "Proyectos"],
    ["/admin/colaboradoras", "Personas"],
  ],
};

// Un ícono por ítem de MENUS[rol], EN EL MISMO ORDEN (los usa la barra inferior del móvil).
export const ICONOS = {
  col: ["panel", "proyectos", "postulaciones", "mensajes"],
  org: ["panel", "proyectos", "colaboradoras", "mensajes"],
  adm: ["panel", "megafono", "x", "colectivos", "proyectos", "colaboradoras"],
};

// Etiquetas más cortas para la barra inferior del móvil (opcional).
export const ETIQUETA_MOVIL = { "Mis proyectos": "Proyectos", Colaboradores: "Personas" };

// Enlaces del pie de página.
export const ENLACES_PIE = [
  { to: "/terminos", label: "Términos y condiciones" },
  { to: "/accesibilidad", label: "Accesibilidad" },
  { to: "/api-estadisticas", label: "API de estadísticas" },
  { to: "/contacto", label: "Contacto" },
  // conPantallaActual: el enlace lleva ?desde=/pantalla/actual (para saber dónde pasó)
  { to: "/reportar", label: "Reportar un problema", conPantallaActual: true },
];

/** Convierte el menú de un rol en los destinos de la barra inferior (móvil). */
export function destinosMovil(rol, noLeidos = 0) {
  return MENUS[rol].map(([to, label, end], indice) => ({
    to,
    end,
    label: ETIQUETA_MOVIL[label] || label,
    icon: ICONOS[rol][indice],
    badge: label === "Mensajes" ? noLeidos : 0,
  }));
}

/* eslint-disable react/prop-types */
/* eslint-disable react/react-in-jsx-scope */
/**
 * Sesión con Keycloak (rol: null | 'col' | 'org' | 'adm') y modo daltónico.
 *
 * USO: useAuth() → { rol, id, cargandoSesion, entrar(), salir(), dalt, toggleDalt }.
 *      <Privada rol="org"> protege una ruta.
 *      <EsperarSesion> envuelve pantallas que deciden algo según haya sesión o no.
 *   · cargandoSesion: true mientras Keycloak revisa si hay sesión (al abrir o recargar la app).
 *     Las pantallas públicas se muestran igual; las privadas esperan con un esqueleto.
 */
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import keycloak from "../api/keycloack.js";
import { RowsSkeleton } from "../moleculas";
import sh from "../plantillas/disposicion.module.css";

const Ctx = createContext(null);

// Normaliza el rol al formato que esperan tus rutas ('col' | 'org' | 'adm')
export const normalizarRol = (rolBackend) => {
  if (!rolBackend) return null;
  const rol = rolBackend.toLowerCase();
  if (rol === "col" || rol === "org" || rol === "adm") return rol;
  if (rol === "admin") return "adm";
  return null;
};

export function AuthProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [perfilCompletado, setPerfilCompletado] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState(null);
  const isRun = useRef(false);

  // Conservamos intacto el modo daltónico de tu aplicación
  const [dalt, setDalt] = useState(() => {
    try {
      return localStorage.getItem("cav-daltonico") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = dalt ? "daltonico" : "estandar";
    try {
      localStorage.setItem("cav-daltonico", dalt ? "1" : "0");
    } catch {
      /* sin storage */
    }
  }, [dalt]);

  // Consulta tu endpoint GET /auth/estado en Express
  const cargarEstadoPerfil = async () => {
    if (!keycloak.authenticated || !keycloak.token) {
      setPerfilCompletado(false);
      setUsuario(null);
      setRol(null);
      return null;
    }

    // Si el token de Keycloak trae rol admin, entra directo sin tocar el backend
    const rolesToken = keycloak.tokenParsed?.realm_access?.roles || [];
    if (rolesToken.some((rolDelToken) => ["admin", "adm"].includes(rolDelToken.toLowerCase()))) {
      setPerfilCompletado(true);
      setRol("adm");
      setUsuario(null);
      return { perfilCompletado: true, rol: "adm", datos: null };
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/estado`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setPerfilCompletado(data.perfilCompletado);
        if (data.perfilCompletado) {
          setRol(normalizarRol(data.rol));
          setUsuario(data.datos || null);
        } else {
          setRol(null);
          setUsuario(null);
        }
        return data;
      }
    } catch (error) {
      console.error("Error al verificar perfil en el backend:", error);
    }
    return null;
  };

  useEffect(() => {
    if (isRun.current) return;
    isRun.current = true;

    keycloak
      .init({
        onLoad: "check-sso",
        pkceMethod: "S256",
        checkLoginIframe: false,
      })
      .then(async (auth) => {
        setAuthenticated(auth);
        if (auth) {
          await cargarEstadoPerfil();
        }
        setIsReady(true);
      })
      .catch((err) => {
        console.error("Error inicializando Keycloak:", err);
        setIsReady(true);
      });
  }, []);

  const entrar = () => {
    keycloak.login({
      redirectUri: window.location.origin + "/comprobar-perfil",
    });
  };

  const salir = () => {
    setRol(null);
    setUsuario(null);
    setPerfilCompletado(false);
    keycloak.logout({
      redirectUri: window.location.origin,
    });
  };

  return (
    <Ctx.Provider
      value={{
        rol,
        entrar,
        salir,
        dalt,
        toggleDalt: () => setDalt((activo) => !activo),
        keycloak,
        token: keycloak.token,
        authenticated,
        perfilCompletado,
        usuario,
        recargarPerfil: cargarEstadoPerfil,
        id: usuario?._id ?? null,
        cargandoSesion: !isReady,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);

/** Ruta privada: sin sesión va a Ingresar; sin perfil va a Registro; con otro rol va a sin-permiso. */
export function Privada({ rol, children }) {
  const sesion = useAuth();
  const loc = useLocation();

  // Todavía no sabemos si hay sesión: si decidimos ahora, lo mandaríamos a Ingresar de más
  if (sesion.cargandoSesion) {
    return <EsqueletoDeSesion />;
  }

  if (!sesion.authenticated) {
    return <Navigate to={`/ingresar?volver=${encodeURIComponent(loc.pathname)}`} replace />;
  }

  if (!sesion.perfilCompletado) {
    return <Navigate to="/registro" replace />;
  }

  if (rol && sesion.rol !== rol) {
    return <Navigate to="/sin-permiso" replace />;
  }

  return children;
}

/**
 * Para pantallas que deciden algo según haya sesión o no (Ingresar, ComprobarPerfil): las
 * muestra recién cuando Keycloak terminó de revisar. Antes, el mismo esqueleto que Privada.
 */
export function EsperarSesion({ children }) {
  const { cargandoSesion } = useAuth();
  return cargandoSesion ? <EsqueletoDeSesion /> : children;
}

/** Lo que se ve mientras Keycloak revisa la sesión: filas grises, como al cargar una pantalla. */
function EsqueletoDeSesion() {
  return (
    <div className={`container ${sh.page}`}>
      <RowsSkeleton cantidad={4} />
    </div>
  );
}

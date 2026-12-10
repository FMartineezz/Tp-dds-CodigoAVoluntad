/* eslint-disable react/react-in-jsx-scope */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Field, StatusBadge, Tag } from '../atomos';
import { BarrasApiladas } from '../moleculas';
import { Footer, ListaDeAccesibilidad, MenuUsuario, ToggleAccesibilidad } from '../organismos';
import { AccesibilidadProvider, CLAVE_ACCESIBILIDAD } from '../contexto';
import { EstadoTag } from '../paginas/admin/auxiliares.js';
import { sinAnimaciones } from '../utilidades/sinAnimaciones.js';
import Info from '../paginas/publico/Info.js';
import { usePreferenciasDeLaCuenta } from '../hooks';
import {
  guardarPreferenciasAccesibilidad,
  obtenerPreferenciasAccesibilidad,
} from '../api/preferencias.js';

// El menú «Mi cuenta» necesita una sesión: simulamos una cuenta de colectivo
vi.mock('../contexto', async (original) => ({
  ...(await original()),
  useAuth: () => ({ rol: 'org', salir: () => {} }),
}));

// Las preferencias de la cuenta no viajan al backend en los tests
vi.mock('../api/preferencias.js', () => ({
  obtenerPreferenciasAccesibilidad: vi.fn(async () => []),
  guardarPreferenciasAccesibilidad: vi.fn(async (opciones) => opciones),
}));

const htmlBase = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
const cssAccesibilidad = readFileSync(resolve(import.meta.dirname, 'accesibilidad.css'), 'utf8');

const TODAS = 'graficos iconos bordes animaciones texto';

/** Lo que tiene <html data-accesibilidad>, ordenado para comparar sin importar el orden. */
const mejorasEnHtml = () =>
  (document.documentElement.dataset.accesibilidad ?? '').split(' ').filter(Boolean).sort().join(' ');
const ordenadas = (texto) => texto.split(' ').sort().join(' ');

/** Toggle, la lista de la pantalla /accesibilidad y el footer con el mismo estado, más un botón para probar el clic afuera. */
function renderConToggleYPantalla() {
  return render(
    <MemoryRouter>
      <AccesibilidadProvider>
        <ToggleAccesibilidad />
        <main><ListaDeAccesibilidad /></main>
        <Footer enlaces={[]} />
      </AccesibilidadProvider>
      <button type="button">Afuera</button>
    </MemoryRouter>,
  );
}

const boton = () => screen.getByRole('button', { name: /^accesibilidad/i });
const menu = () => document.getElementById(boton().getAttribute('aria-controls'));

/** Las casillas de la pantalla /accesibilidad (no las del menú del toggle). */
const pantalla = () => within(screen.getByRole('main'));

describe('toggle de accesibilidad', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.accesibilidad;
  });

  test('index.html aplica lo guardado antes de dibujar y ya no trae el simulador de protanopía', () => {
    expect(htmlBase).toMatch(/localStorage\.getItem\('cav-accesibilidad'\)/);
    expect(htmlBase).not.toMatch(/feColorMatrix|data-vision|data-patron/);
  });

  test('cada mejora del CSS cuelga de su propia opción', () => {
    const sinComentarios = cssAccesibilidad.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sinComentarios).not.toMatch(/data-patron|data-vision|data-theme/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='graficos'\] \[data-tramo='pendientes'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='iconos'\] \[aria-invalid='true'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='iconos'\] \[data-grupo='espera'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='bordes'\] \[data-status='rechazada'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='animaciones'\] \*:not\(\[data-movimiento-necesario\]\)/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='texto'\] \{\s*font-size: 125%;/);
  });

  test('«Reducir animaciones» también frena los movimientos hechos con JS', () => {
    renderConToggleYPantalla();
    expect(sinAnimaciones()).toBe(false);

    fireEvent.click(pantalla().getByRole('checkbox', { name: /reducir animaciones/i }));
    expect(mejorasEnHtml()).toBe('animaciones');
    expect(sinAnimaciones()).toBe(true);
  });

  test('arranca sin mejoras: nada cambia hasta que alguien aprieta el toggle', () => {
    renderConToggleYPantalla();
    expect(mejorasEnHtml()).toBe('');
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
  });

  test('el primer clic prende todo y abre el menú; los siguientes solo abren y cierran', () => {
    renderConToggleYPantalla();

    fireEvent.click(boton());
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
    expect(boton()).toHaveAttribute('aria-expanded', 'true');
    expect(boton()).toHaveAccessibleName(/activadas/i);

    // Segundo clic: cierra, sin apagar nada
    fireEvent.click(boton());
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));

    // Tercero: vuelve a abrir, sin cambiar lo elegido
    fireEvent.click(boton());
    expect(boton()).toHaveAttribute('aria-expanded', 'true');
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
  });

  test('«Seleccionar todas» prende y apaga todo, y queda a medias si hay algunas', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    const lista = within(menu());

    const todas = lista.getByRole('checkbox', { name: /deseleccionar todas/i });
    expect(todas).toBeChecked();

    // Apago una: «Todas» queda a medias y la mejora sale de <html>
    fireEvent.click(lista.getByRole('checkbox', { name: /errores y estados con íconos/i }));
    expect(mejorasEnHtml()).toBe(ordenadas('graficos bordes animaciones texto'));
    const aMedias = lista.getByRole('checkbox', { name: /^seleccionar todas/i });
    expect(aMedias).not.toBeChecked();
    expect(aMedias.indeterminate).toBe(true);

    // «Seleccionar todas» vuelve a prender todo
    fireEvent.click(aMedias);
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));

    // «Deseleccionar todas» apaga todo
    fireEvent.click(lista.getByRole('checkbox', { name: /deseleccionar todas/i }));
    expect(mejorasEnHtml()).toBe('');
    expect(boton()).toHaveAccessibleName('Accesibilidad');
  });

  test('si se apagó todo, el próximo clic en el toggle vuelve a prender todo', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    fireEvent.click(within(menu()).getByRole('checkbox', { name: /deseleccionar todas/i }));
    fireEvent.click(boton()); // cierra
    fireEvent.click(boton()); // abre y, como no había nada, prende todo
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
  });

  test('el toggle y la pantalla comparten el mismo estado; el pie no tiene casillas', () => {
    renderConToggleYPantalla();
    fireEvent.click(pantalla().getByRole('checkbox', { name: /bordes distintivos/i }));
    expect(mejorasEnHtml()).toBe('bordes');

    fireEvent.click(boton());
    // Ya había una prendida: el primer clic no prende el resto
    expect(mejorasEnHtml()).toBe('bordes');
    expect(within(menu()).getByRole('checkbox', { name: /bordes distintivos/i })).toBeChecked();
    expect(within(screen.getByRole('contentinfo')).queryByRole('checkbox')).toBeNull();
  });

  test('lo elegido se guarda y vuelve al recargar; si lo guardado está roto arranca vacío', () => {
    const { unmount } = renderConToggleYPantalla();
    fireEvent.click(pantalla().getByRole('checkbox', { name: /texturas en gráficos/i }));
    expect(JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD))).toEqual(['graficos']);

    // Recarga: lo guardado vuelve
    unmount();
    delete document.documentElement.dataset.accesibilidad;
    const recargada = renderConToggleYPantalla();
    expect(mejorasEnHtml()).toBe('graficos');
    recargada.unmount();

    // Guardado roto: arranca sin mejoras, sin romper
    localStorage.setItem(CLAVE_ACCESIBILIDAD, '{roto');
    render(<AccesibilidadProvider><span /></AccesibilidadProvider>);
    expect(mejorasEnHtml()).toBe('');
  });

  test('«Mi cuenta» es un menú de enlaces: lleva a la pantalla de accesibilidad, sin casillas', () => {
    render(<MemoryRouter><MenuUsuario /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /mi cuenta/i }));
    expect(screen.getByRole('link', { name: 'Opciones de accesibilidad' })).toHaveAttribute('href', '/accesibilidad');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  test('Escape cierra el menú y devuelve el foco; el clic afuera también lo cierra', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    const casilla = within(menu()).getByRole('checkbox', { name: /errores y estados con íconos/i });

    // Tocar una casilla no cierra el menú
    fireEvent.click(casilla);
    expect(boton()).toHaveAttribute('aria-expanded', 'true');

    casilla.focus();
    fireEvent.keyDown(casilla, { key: 'Escape' });
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
    expect(boton()).toHaveFocus();

    fireEvent.click(boton());
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Afuera' }));
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
  });

  test('los componentes siguen exponiendo los atributos de los que cuelga el CSS', () => {
    const { container } = render(
      <MemoryRouter>
        <BarrasApiladas
          titulo="Postulaciones"
          datos={[{ etiqueta: 'Apoyo escolar', aceptadas: 6, pendientes: 3, rechazadas: 2 }]}
        />
        <Field label="Email" error="Falta el dominio" />
        <EstadoTag estado="en_revision" />
        <EstadoTag estado="resuelto" />
        <Tag tone="sand">Diseño</Tag>
        <StatusBadge status="rechazada" />
      </MemoryRouter>,
    );

    expect(container.querySelectorAll('[data-barras-barra] > [data-tramo]')).toHaveLength(3);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('En revisión')).toHaveAttribute('data-grupo', 'revision');
    expect(screen.getByText('Resuelto')).toHaveAttribute('data-grupo', 'cerrado');
    expect(screen.getByText('Diseño')).not.toHaveAttribute('data-grupo');
    expect(screen.getByText('Rechazada')).toHaveAttribute('data-status', 'rechazada');
  });
});

describe('pantalla /accesibilidad con sesión', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.accesibilidad;
    vi.clearAllMocks();
  });

  /** La pantalla de accesibilidad, con la sesión de colectivo del mock de useAuth. */
  const renderPantalla = () =>
    render(
      <MemoryRouter>
        <AccesibilidadProvider>
          <Info tema="accesibilidad" />
        </AccesibilidadProvider>
      </MemoryRouter>,
    );
  const guardarBoton = () => screen.getByRole('button', { name: 'Guardar preferencias' });

  test('arranca con todo apagado, sin el párrafo del toggle ni «Volver al inicio»', () => {
    renderPantalla();
    expect(screen.getAllByRole('checkbox').every((casilla) => !casilla.checked)).toBe(true);
    expect(screen.queryByText(/Además, estas opciones/)).toBeNull();
    expect(screen.queryByRole('link', { name: /volver al inicio/i })).toBeNull();
    expect(guardarBoton()).toHaveAttribute('aria-disabled', 'true'); // nada que guardar todavía
  });

  test('las casillas no cambian nada hasta «Guardar preferencias», que las guarda en la cuenta', async () => {
    renderPantalla();
    fireEvent.click(screen.getByRole('checkbox', { name: /bordes distintivos/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /texto más grande/i }));
    expect(mejorasEnHtml()).toBe('');

    fireEvent.click(guardarBoton());

    expect(await screen.findByText(/guardadas en tu cuenta/i)).toBeInTheDocument();
    expect(guardarPreferenciasAccesibilidad).toHaveBeenCalledWith(['bordes', 'texto']);
    expect(mejorasEnHtml()).toBe('bordes texto');
    expect(guardarBoton()).toHaveAttribute('aria-disabled', 'true');
  });

  test('si el backend falla avisa y no aplica nada', async () => {
    guardarPreferenciasAccesibilidad.mockRejectedValueOnce(new Error('caído'));
    renderPantalla();
    fireEvent.click(screen.getByRole('checkbox', { name: /texturas en gráficos/i }));

    fireEvent.click(guardarBoton());

    expect(await screen.findByText(/no pudimos guardar tus preferencias/i)).toBeInTheDocument();
    expect(mejorasEnHtml()).toBe('');
  });

  test('al entrar con una cuenta se aplican las preferencias que tiene guardadas', async () => {
    obtenerPreferenciasAccesibilidad.mockResolvedValueOnce(['iconos', 'animaciones']);
    function ConLaCuenta() {
      usePreferenciasDeLaCuenta();
      return null;
    }
    render(<AccesibilidadProvider><ConLaCuenta /></AccesibilidadProvider>);

    await waitFor(() => expect(mejorasEnHtml()).toBe('animaciones iconos'));
  });
});

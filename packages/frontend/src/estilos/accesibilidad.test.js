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

// El menú "Mi cuenta" necesita una sesión: simulamos una cuenta de colectivo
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

const TODAS = 'graficos iconos bordes animaciones';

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
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='iconos'\] \[data-grupo='descartado'\]::before \{\s*content: '✕';/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='bordes'\] \[data-status='pendiente'\],\s*:root\[data-accesibilidad~='bordes'\] \[data-grupo='espera'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='bordes'\] \[data-status='rechazada'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='bordes'\] \[data-grupo='descartado'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='bordes'\] \[data-status='cerrado'\],\s*:root\[data-accesibilidad~='bordes'\] \[data-status='finalizado'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-accesibilidad~='animaciones'\] \*:not\(\[data-movimiento-necesario\]\)/);
    expect(cssAccesibilidad).not.toMatch(/data-accesibilidad~='texto|--escala-texto/);
  });

  test('"Reducir animaciones" también frena los movimientos hechos con JS', () => {
    renderConToggleYPantalla();
    expect(sinAnimaciones()).toBe(false);

    fireEvent.click(pantalla().getByRole('checkbox', { name: /reducir animaciones/i }));
    expect(mejorasEnHtml()).toBe('animaciones');
    expect(sinAnimaciones()).toBe(true);
  });

  test('arranca sin mejoras: abrir y cerrar el menú no activa ninguna opción', () => {
    renderConToggleYPantalla();
    expect(mejorasEnHtml()).toBe('');
    expect(boton()).toHaveAttribute('aria-expanded', 'false');

    // Primer clic: abre el menú pero mantiene todo desactivado
    fireEvent.click(boton());
    expect(boton()).toHaveAttribute('aria-expanded', 'true');
    expect(boton()).toHaveAccessibleName('Accesibilidad');
    expect(mejorasEnHtml()).toBe('');

    const lista = within(menu());
    const casillas = lista.getAllByRole('checkbox');
    expect(casillas.every((casilla) => !casilla.checked)).toBe(true);
    const todas = lista.getByRole('checkbox', { name: /^seleccionar todas/i });
    expect(todas.indeterminate).toBe(false);

    // Segundo clic: cierra, sigue sin activar nada
    fireEvent.click(boton());
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
    expect(mejorasEnHtml()).toBe('');

    // Tercero: vuelve a abrir, sigue sin activar nada
    fireEvent.click(boton());
    expect(boton()).toHaveAttribute('aria-expanded', 'true');
    expect(mejorasEnHtml()).toBe('');
  });

  test('"Seleccionar todas" activa y desactiva todo solo al marcarla explícitamente, y refleja cambios individuales', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    const lista = within(menu());

    // Al marcar "Seleccionar todas" se activan todas las mejoras
    fireEvent.click(lista.getByRole('checkbox', { name: /^seleccionar todas/i }));
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
    expect(boton()).toHaveAccessibleName(/activadas/i);
    const deseleccionar = lista.getByRole('checkbox', { name: /deseleccionar todas/i });
    expect(deseleccionar).toBeChecked();
    expect(deseleccionar.indeterminate).toBe(false);

    // Al apagar una individual, "Seleccionar todas" queda a medias y la mejora sale de <html>
    fireEvent.click(lista.getByRole('checkbox', { name: /errores y estados con íconos/i }));
    expect(mejorasEnHtml()).toBe(ordenadas('graficos bordes animaciones'));
    const aMedias = lista.getByRole('checkbox', { name: /^seleccionar todas/i });
    expect(aMedias).not.toBeChecked();
    expect(aMedias.indeterminate).toBe(true);

    // Al volver a marcar la opción individual faltante, "Seleccionar todas" pasa a marcada
    fireEvent.click(lista.getByRole('checkbox', { name: /errores y estados con íconos/i }));
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
    const todasOtraVez = lista.getByRole('checkbox', { name: /deseleccionar todas/i });
    expect(todasOtraVez).toBeChecked();
    expect(todasOtraVez.indeterminate).toBe(false);

    // "Deseleccionar todas" apaga todo
    fireEvent.click(todasOtraVez);
    expect(mejorasEnHtml()).toBe('');
    expect(boton()).toHaveAccessibleName('Accesibilidad');
    const todasApagadas = lista.getByRole('checkbox', { name: /^seleccionar todas/i });
    expect(todasApagadas).not.toBeChecked();
    expect(todasApagadas.indeterminate).toBe(false);
  });

  test('muestra solo las cuatro mejoras sin descripciones y sin "Texto más grande"', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    const lista = within(menu());

    expect(lista.getAllByRole('checkbox')).toHaveLength(5); // Seleccionar todas + 4 mejoras
    expect(lista.queryByText(/texto más grande/i)).toBeNull();
    expect(lista.queryByRole('radiogroup')).toBeNull();
    expect(lista.queryByText(/rayas, puntos/i)).toBeNull();
  });

  test('si se apagó todo, cerrar y volver a abrir el menú mantiene todo desactivado', () => {
    renderConToggleYPantalla();
    fireEvent.click(boton());
    fireEvent.click(within(menu()).getByRole('checkbox', { name: /^seleccionar todas/i }));
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));

    fireEvent.click(within(menu()).getByRole('checkbox', { name: /deseleccionar todas/i }));
    expect(mejorasEnHtml()).toBe('');

    fireEvent.click(boton()); // cierra
    fireEvent.click(boton()); // vuelve a abrir: no debe reactivar nada
    expect(mejorasEnHtml()).toBe('');
    expect(within(menu()).getAllByRole('checkbox').every((casilla) => !casilla.checked)).toBe(true);
  });

  test('el toggle y la pantalla comparten el mismo estado; el pie no tiene casillas', () => {
    renderConToggleYPantalla();
    fireEvent.click(pantalla().getByRole('checkbox', { name: /bordes distintivos/i }));
    expect(mejorasEnHtml()).toBe('bordes');

    fireEvent.click(boton());
    expect(mejorasEnHtml()).toBe('bordes');
    expect(within(menu()).getByRole('checkbox', { name: /bordes distintivos/i })).toBeChecked();
    expect(within(menu()).getByRole('checkbox', { name: /^seleccionar todas/i }).indeterminate).toBe(true);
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

  test('"Mi cuenta" es un menú de enlaces: lleva a la pantalla de accesibilidad, sin casillas', () => {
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
        <EstadoTag estado="descartada" />
        <Tag tone="sand">Diseño</Tag>
        <StatusBadge status="rechazada" />
        <StatusBadge status="finalizado" />
      </MemoryRouter>,
    );

    expect(container.querySelectorAll('[data-barras-barra] > [data-tramo]')).toHaveLength(3);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('En revisión')).toHaveAttribute('data-grupo', 'revision');
    expect(screen.getByText('Resuelto')).toHaveAttribute('data-grupo', 'cerrado');
    expect(screen.getByText('Descartada')).toHaveAttribute('data-grupo', 'descartado');
    expect(screen.getByText('Diseño')).not.toHaveAttribute('data-grupo');
    expect(screen.getByText('Rechazada')).toHaveAttribute('data-status', 'rechazada');
    expect(screen.getByText('Finalizado')).toHaveAttribute('data-status', 'finalizado');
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

  test('arranca con todo apagado, sin el párrafo del toggle ni "Volver al inicio"', () => {
    renderPantalla();
    expect(screen.getAllByRole('checkbox').every((casilla) => !casilla.checked)).toBe(true);
    expect(screen.queryByText(/Además, estas opciones/)).toBeNull();
    expect(screen.queryByRole('link', { name: /volver al inicio/i })).toBeNull();
    expect(guardarBoton()).toHaveAttribute('aria-disabled', 'true'); // nada que guardar todavía
  });

  test('las casillas no cambian nada hasta "Guardar preferencias", que las guarda en la cuenta', async () => {
    renderPantalla();
    fireEvent.click(screen.getByRole('checkbox', { name: /bordes distintivos/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /reducir animaciones/i }));
    expect(mejorasEnHtml()).toBe('');

    fireEvent.click(guardarBoton());

    expect(await screen.findByText(/guardadas en tu cuenta/i)).toBeInTheDocument();
    expect(guardarPreferenciasAccesibilidad).toHaveBeenCalledWith(['bordes', 'animaciones']);
    await waitFor(() => expect(mejorasEnHtml()).toBe('animaciones bordes'));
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

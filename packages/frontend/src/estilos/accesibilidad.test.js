/* eslint-disable react/react-in-jsx-scope */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Field, StatusBadge, Tag } from '../atomos';
import { BarrasApiladas } from '../moleculas';
import { Footer, MenuUsuario, ToggleAccesibilidad } from '../organismos';
import { AccesibilidadProvider, CLAVE_ACCESIBILIDAD } from '../contexto';
import { EstadoTag } from '../paginas/admin/auxiliares.js';
import { sinAnimaciones } from '../utilidades/sinAnimaciones.js';

// El menú «Mi cuenta» necesita una sesión: simulamos una cuenta de colectivo
vi.mock('../contexto', async (original) => ({
  ...(await original()),
  useAuth: () => ({ rol: 'org', salir: () => {} }),
}));

const htmlBase = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
const cssAccesibilidad = readFileSync(resolve(import.meta.dirname, 'accesibilidad.css'), 'utf8');

const TODAS = 'graficos iconos bordes animaciones texto';

/** Lo que tiene <html data-accesibilidad>, ordenado para comparar sin importar el orden. */
const mejorasEnHtml = () =>
  (document.documentElement.dataset.accesibilidad ?? '').split(' ').filter(Boolean).sort().join(' ');
const ordenadas = (texto) => texto.split(' ').sort().join(' ');

/** Toggle, menú «Mi cuenta» y footer con el mismo estado, más un botón para probar el clic afuera. */
function renderConToggleYCuenta() {
  return render(
    <MemoryRouter>
      <AccesibilidadProvider>
        <ToggleAccesibilidad />
        <MenuUsuario />
        <Footer enlaces={[]} />
      </AccesibilidadProvider>
      <button type="button">Afuera</button>
    </MemoryRouter>,
  );
}

const boton = () => screen.getByRole('button', { name: /^accesibilidad/i });
const menu = () => document.getElementById(boton().getAttribute('aria-controls'));

/** Abre «Mi cuenta» y devuelve su sección de opciones de accesibilidad. */
function abrirCuenta() {
  const miCuenta = screen.getByRole('button', { name: /mi cuenta/i });
  if (miCuenta.getAttribute('aria-expanded') !== 'true') fireEvent.click(miCuenta);
  return within(screen.getByRole('group', { name: 'Opciones de accesibilidad' }));
}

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
    renderConToggleYCuenta();
    expect(sinAnimaciones()).toBe(false);

    const cuenta = abrirCuenta();
    fireEvent.click(cuenta.getByRole('checkbox', { name: /reducir animaciones/i }));
    expect(mejorasEnHtml()).toBe('animaciones');
    expect(sinAnimaciones()).toBe(true);
  });

  test('arranca sin mejoras: nada cambia hasta que alguien aprieta el toggle', () => {
    renderConToggleYCuenta();
    expect(mejorasEnHtml()).toBe('');
    expect(boton()).toHaveAttribute('aria-expanded', 'false');
  });

  test('el primer clic prende todo y abre el menú; los siguientes solo abren y cierran', () => {
    renderConToggleYCuenta();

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
    renderConToggleYCuenta();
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
    renderConToggleYCuenta();
    fireEvent.click(boton());
    fireEvent.click(within(menu()).getByRole('checkbox', { name: /deseleccionar todas/i }));
    fireEvent.click(boton()); // cierra
    fireEvent.click(boton()); // abre y, como no había nada, prende todo
    expect(mejorasEnHtml()).toBe(ordenadas(TODAS));
  });

  test('el toggle y «Mi cuenta» comparten el mismo estado; el pie ya no tiene casillas', () => {
    renderConToggleYCuenta();
    const cuenta = abrirCuenta();

    fireEvent.click(cuenta.getByRole('checkbox', { name: /bordes distintivos/i }));
    expect(mejorasEnHtml()).toBe('bordes');

    fireEvent.click(boton());
    // Ya había una prendida: el primer clic no prende el resto
    expect(mejorasEnHtml()).toBe('bordes');
    expect(within(menu()).getByRole('checkbox', { name: /bordes distintivos/i })).toBeChecked();
    expect(within(screen.getByRole('contentinfo')).queryByRole('checkbox')).toBeNull();
  });

  test('lo elegido se guarda y vuelve al recargar; si lo guardado está roto arranca vacío', () => {
    const { unmount } = renderConToggleYCuenta();
    const cuenta = abrirCuenta();
    fireEvent.click(cuenta.getByRole('checkbox', { name: /texturas en gráficos/i }));
    expect(JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD))).toEqual(['graficos']);

    // Recarga: lo guardado vuelve
    unmount();
    delete document.documentElement.dataset.accesibilidad;
    const recargada = renderConToggleYCuenta();
    expect(mejorasEnHtml()).toBe('graficos');
    recargada.unmount();

    // Guardado roto: arranca sin mejoras, sin romper
    localStorage.setItem(CLAVE_ACCESIBILIDAD, '{roto');
    render(<AccesibilidadProvider><span /></AccesibilidadProvider>);
    expect(mejorasEnHtml()).toBe('');
  });

  test('Escape cierra el menú y devuelve el foco; el clic afuera también lo cierra', () => {
    renderConToggleYCuenta();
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

/* eslint-disable react/react-in-jsx-scope */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Field, StatusBadge, Tag } from '../atomos';
import { BarrasApiladas, TagPicker } from '../moleculas';
import { AjustesVisuales, Footer } from '../organismos';
import { CLAVE_PATRON, CLAVE_VISION, VisionProvider } from '../contexto';
import { EstadoTag } from '../paginas/admin/auxiliares.js';
import Info from '../paginas/publico/Info.js';

const htmlBase = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
const cssAccesibilidad = readFileSync(resolve(import.meta.dirname, 'accesibilidad.css'), 'utf8');
const cssVision = readFileSync(resolve(import.meta.dirname, 'temas/vision.css'), 'utf8');

describe('simulación de protanopía, refuerzo visual independiente y menú Ajustes visuales', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.vision;
    delete document.documentElement.dataset.patron;
    delete document.documentElement.dataset.theme;
  });

  test('index.html incluye el filtro SVG feColorMatrix de Machado (2009) en linearRGB y script anti-parpadeo', () => {
    expect(htmlBase).toMatch(/id="vision-protanopia"/);
    expect(htmlBase).toMatch(/color-interpolation-filters="linearRGB"/);
    expect(htmlBase).toMatch(
      /0\.152 1\.053 -0\.205 0 0\s+0\.115 0\.786 0\.099 0 0\s+-0\.004 -0\.048 1\.052 0 0\s+0 0 0 1 0/
    );
    expect(htmlBase).toMatch(/localStorage\.getItem\('cav-vision'\)/);
    expect(htmlBase).toMatch(/localStorage\.getItem\('cav-patron'\)/);
  });

  test('vision.css aplica el filtro SVG en :root sin contradecirlo con cambios de paleta', () => {
    expect(cssVision).toMatch(/:root\[data-vision='estandar'\]\s*\{\s*filter:\s*none;/);
    expect(cssVision).toMatch(/:root\[data-vision='protanopia'\]\s*\{\s*filter:\s*url\('#vision-protanopia'\);/);

    // No debe sobrescribir tokens de paleta ni aplicar la matriz de protanopía a otros perfiles.
    const sinComentarios = cssVision.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sinComentarios).not.toMatch(/--green-700|--red-700|--yellow-400|--orange-500/);
    expect(sinComentarios).not.toMatch(/data-vision='deuteranopia'/);
    expect(sinComentarios).not.toMatch(/data-vision='tritanopia'/);
  });

  test('accesibilidad.css depende exclusivamente de data-patron="true" y nunca de data-vision ni data-theme', () => {
    const sinComentarios = cssAccesibilidad.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sinComentarios).not.toMatch(/data-theme/);
    expect(sinComentarios).not.toMatch(/data-vision/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-tramo='pendientes'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-tramo='rechazadas'\]/);
    expect(cssAccesibilidad).toMatch(/@container/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[aria-invalid='true'\]/);
    expect(cssAccesibilidad).toMatch(/· con error/);
    expect(cssAccesibilidad).toMatch(/⚠/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-grupo='espera'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-grupo='revision'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-grupo='cerrado'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-status='pendiente'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-status='rechazada'\]/);
    expect(cssAccesibilidad).toMatch(/:root\[data-patron='true'\] \[data-status='cerrado'\]/);
  });

  test('las 4 combinaciones (Estándar/Protanopía × Patrones activados/desactivados) funcionan y persisten al recargar', () => {
    const { unmount } = render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    // 1. Combinación inicial por defecto: Estándar + Patrones y etiquetas activados.
    expect(document.documentElement.dataset.vision).toBe('estandar');
    expect(document.documentElement.dataset.patron).toBe('true');

    const trigger = screen.getByRole('button', { name: /ajustes visuales/i });
    fireEvent.click(trigger);

    const radioEstandar = screen.getByRole('radio', { name: /estándar/i });
    const radioProtanopia = screen.getByRole('radio', { name: /protanopía/i });
    const radioDeuteranopia = screen.getByRole('radio', { name: /deuteranopía/i });
    const radioTritanopia = screen.getByRole('radio', { name: /tritanopía/i });
    const switchPatron = screen.getByRole('switch', { name: /patrones y etiquetas/i });

    expect(radioEstandar).toHaveAttribute('aria-checked', 'true');
    expect(switchPatron).toHaveAttribute('aria-checked', 'true');

    // Deuteranopía y Tritanopía aparecen explícitamente como pendientes y deshabilitadas.
    expect(radioDeuteranopia).toBeDisabled();
    expect(radioDeuteranopia).toHaveTextContent(/pendiente/i);
    expect(radioTritanopia).toBeDisabled();
    expect(radioTritanopia).toHaveTextContent(/pendiente/i);

    // 2. Estándar + Patrones y etiquetas desactivados.
    fireEvent.click(switchPatron);
    expect(document.documentElement.dataset.vision).toBe('estandar');
    expect(document.documentElement.dataset.patron).toBe('false');
    expect(localStorage.getItem(CLAVE_PATRON)).toBe('false');

    // 3. Protanopía + Patrones y etiquetas desactivados.
    fireEvent.click(radioProtanopia);
    expect(document.documentElement.dataset.vision).toBe('protanopia');
    expect(document.documentElement.dataset.patron).toBe('false');
    expect(localStorage.getItem(CLAVE_VISION)).toBe('protanopia');

    // 4. Protanopía + Patrones y etiquetas activados.
    fireEvent.click(switchPatron);
    expect(document.documentElement.dataset.vision).toBe('protanopia');
    expect(document.documentElement.dataset.patron).toBe('true');
    expect(localStorage.getItem(CLAVE_VISION)).toBe('protanopia');
    expect(localStorage.getItem(CLAVE_PATRON)).toBe('true');

    // Simula recarga completa: debe recuperar Protanopía + Patrones activados.
    unmount();
    delete document.documentElement.dataset.vision;
    delete document.documentElement.dataset.patron;

    render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    expect(document.documentElement.dataset.vision).toBe('protanopia');
    expect(document.documentElement.dataset.patron).toBe('true');

    // Volver a Estándar restaura data-vision="estandar" sin apagar Patrones y etiquetas.
    fireEvent.click(screen.getByRole('button', { name: /ajustes visuales/i }));
    fireEvent.click(screen.getByRole('radio', { name: /estándar/i }));
    expect(document.documentElement.dataset.vision).toBe('estandar');
    expect(document.documentElement.dataset.patron).toBe('true');
  });

  test('ignora valores no disponibles en localStorage y cae en estandar de forma segura', () => {
    localStorage.setItem(CLAVE_VISION, 'deuteranopia');
    localStorage.setItem(CLAVE_PATRON, 'false');

    render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    expect(document.documentElement.dataset.vision).toBe('estandar');
    expect(document.documentElement.dataset.patron).toBe('false');
  });

  test('AjustesVisuales soporta teclado, Escape y clic afuera respetando controles internos', () => {
    render(
      <div>
        <VisionProvider>
          <AjustesVisuales />
        </VisionProvider>
        <button type="button">Afuera</button>
      </div>
    );

    const trigger = screen.getByRole('button', { name: /ajustes visuales/i });
    fireEvent.click(trigger);

    const estandar = screen.getByRole('radio', { name: /estándar/i });
    const protanopia = screen.getByRole('radio', { name: /protanopía/i });
    const switchPatron = screen.getByRole('switch', { name: /patrones y etiquetas/i });

    // Flechas solo recorren los perfiles habilitados (salta los pendientes).
    estandar.focus();
    fireEvent.keyDown(estandar, { key: 'ArrowDown' });
    expect(protanopia).toHaveFocus();

    fireEvent.keyDown(protanopia, { key: 'ArrowDown' });
    expect(estandar).toHaveFocus();

    // Tocar controles internos no cierra el panel prematuramente.
    fireEvent.click(switchPatron);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    // Escape cierra el menú y devuelve el foco al botón disparador.
    fireEvent.keyDown(switchPatron, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();

    // Clic afuera cierra el menú.
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Afuera' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  test('Footer e Info no muestran interruptor legado de Modo daltónico y los componentes mantienen sus atributos', () => {
    const { container } = render(
      <MemoryRouter>
        <VisionProvider>
          <Footer enlaces={[{ to: '/accesibilidad', label: 'Accesibilidad' }]} />
          <Info tema="accesibilidad" />
          <BarrasApiladas
            titulo="Postulaciones"
            datos={[{ etiqueta: 'Apoyo escolar', aceptadas: 6, pendientes: 3, rechazadas: 2 }]}
          />
          <Field label="Email" error="Falta el dominio" />
          <TagPicker
            label="Habilidades"
            value={[]}
            options={['Diseño']}
            onChange={() => {}}
            error="Elegí una"
          />
          <EstadoTag estado="pendiente" />
          <EstadoTag estado="en_revision" />
          <EstadoTag estado="resuelto" />
          <Tag tone="sand">Diseño</Tag>
          <StatusBadge status="pendiente" />
          <StatusBadge status="rechazada" />
          <StatusBadge status="cerrado" />
        </VisionProvider>
      </MemoryRouter>
    );

    expect(screen.queryByText(/modo daltónico/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ajustes visuales/i })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-barras-barra] > [data-tramo]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-barras-leyenda] [data-tramo]')).toHaveLength(3);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(container.querySelector('[data-field-control-invalid="true"]')).toBeInTheDocument();
    expect(screen.getByText('En revisión')).toHaveAttribute('data-grupo', 'revision');
    expect(screen.getByText('Resuelto')).toHaveAttribute('data-grupo', 'cerrado');
    expect(screen.getByText('Diseño')).not.toHaveAttribute('data-grupo');
    expect(screen.getByText('Rechazada')).toHaveAttribute('data-status', 'rechazada');
    expect(screen.getByText('Cerrado')).toHaveAttribute('data-status', 'cerrado');
  });
});

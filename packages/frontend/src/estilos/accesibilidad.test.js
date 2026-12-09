/* eslint-disable react/react-in-jsx-scope */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Field, StatusBadge, Tag } from '../atomos';
import { BarrasApiladas, TagPicker } from '../moleculas';
import { AjustesVisuales, Footer } from '../organismos';
import { CLAVE_VISION, VisionProvider } from '../contexto';
import { EstadoTag } from '../paginas/admin/auxiliares.js';
import Info from '../paginas/publico/Info.js';

const cssAccesibilidad = readFileSync(resolve(import.meta.dirname, 'accesibilidad.css'), 'utf8');
const cssVision = readFileSync(resolve(import.meta.dirname, 'temas/vision.css'), 'utf8');

describe('accesibilidad visual por defecto y menú Ajustes visuales', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.vision;
    delete document.documentElement.dataset.theme;
  });

  test('accesibilidad.css activa mejoras por defecto sin depender de data-theme ni data-vision', () => {
    expect(cssAccesibilidad).not.toMatch(/data-theme/);
    expect(cssAccesibilidad).not.toMatch(/data-vision/);

    // Verifica que todas las mejoras estructurales sigan presentes.
    expect(cssAccesibilidad).toMatch(/\[data-tramo='pendientes'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-tramo='rechazadas'\]/);
    expect(cssAccesibilidad).toMatch(/@container/);
    expect(cssAccesibilidad).toMatch(/\[aria-invalid='true'\]/);
    expect(cssAccesibilidad).toMatch(/· con error/);
    expect(cssAccesibilidad).toMatch(/⚠/);
    expect(cssAccesibilidad).toMatch(/\[data-grupo='espera'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-grupo='revision'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-grupo='cerrado'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-status='pendiente'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-status='rechazada'\]/);
    expect(cssAccesibilidad).toMatch(/\[data-status='cerrado'\]/);
  });

  test('temas/vision.css define solo los perfiles adaptados y conserva Estándar con la paleta original', () => {
    expect(cssVision).not.toMatch(/:root\[data-vision='estandar'\]/);
    expect(cssVision).toMatch(/:root\[data-vision='protanopia'\]/);
    expect(cssVision).toMatch(/:root\[data-vision='deuteranopia'\]/);
    expect(cssVision).toMatch(/:root\[data-vision='tritanopia'\]/);
    expect(cssVision).toMatch(/--orange-500:/);
  });

  test('VisionProvider arranca en estandar, persiste en localStorage y recupera al recargar', () => {
    const { unmount } = render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    expect(document.documentElement.dataset.vision).toBe('estandar');
    expect(localStorage.getItem(CLAVE_VISION)).toBe('estandar');

    const trigger = screen.getByRole('button', { name: /ajustes visuales/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Perfil de visión')).toBeInTheDocument();

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);
    expect(screen.getByRole('radio', { name: /estándar/i })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('radio', { name: /protanopía/i }));
    expect(document.documentElement.dataset.vision).toBe('protanopia');
    expect(localStorage.getItem(CLAVE_VISION)).toBe('protanopia');
    expect(screen.getByRole('radio', { name: /protanopía/i })).toHaveAttribute('aria-checked', 'true');

    // Simula recarga de la página desmontando y volviendo a montar VisionProvider.
    unmount();
    delete document.documentElement.dataset.vision;

    render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    expect(document.documentElement.dataset.vision).toBe('protanopia');
    fireEvent.click(screen.getByRole('button', { name: /ajustes visuales/i }));
    expect(screen.getByRole('radio', { name: /protanopía/i })).toHaveAttribute('aria-checked', 'true');
  });

  test('AjustesVisuales admite navegación con teclado (flechas, Home, End y Escape)', () => {
    render(
      <VisionProvider>
        <AjustesVisuales />
      </VisionProvider>
    );

    const trigger = screen.getByRole('button', { name: /ajustes visuales/i });
    fireEvent.click(trigger);

    const estandar = screen.getByRole('radio', { name: /estándar/i });
    const protanopia = screen.getByRole('radio', { name: /protanopía/i });
    const tritanopia = screen.getByRole('radio', { name: /tritanopía/i });

    estandar.focus();
    fireEvent.keyDown(estandar, { key: 'ArrowDown' });
    expect(protanopia).toHaveFocus();

    fireEvent.keyDown(protanopia, { key: 'End' });
    expect(tritanopia).toHaveFocus();

    fireEvent.keyDown(tritanopia, { key: 'Home' });
    expect(estandar).toHaveFocus();

    fireEvent.keyDown(estandar, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  test('Footer e Info ya no muestran el interruptor «Modo daltónico»', () => {
    render(
      <MemoryRouter>
        <VisionProvider>
          <Footer enlaces={[{ to: '/accesibilidad', label: 'Accesibilidad' }]} />
          <Info tema="accesibilidad" />
        </VisionProvider>
      </MemoryRouter>
    );

    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByText(/modo daltónico/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ajustes visuales/i })).toBeInTheDocument();
  });

  test('los componentes conservan todos los atributos de accesibilidad visual sin regresiones', () => {
    const { container } = render(
      <div>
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
      </div>
    );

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

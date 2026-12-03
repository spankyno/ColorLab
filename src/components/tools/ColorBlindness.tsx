import { useState, useMemo } from 'react';
import { simulateColorBlindness } from '../../lib/color';
import type { ColorBlindnessType } from '../../types';
import { cn } from '../../lib/utils';

const TYPES: { id: ColorBlindnessType; label: string; desc: string }[] = [
  { id: 'none', label: 'Normal', desc: 'Visión sin alteraciones' },
  { id: 'protanopia', label: 'Protanopia', desc: 'Ausencia / reducción de rojo' },
  { id: 'deuteranopia', label: 'Deuteranopia', desc: 'Ausencia / reducción de verde' },
  { id: 'tritanopia', label: 'Tritanopia', desc: 'Ausencia / reducción de azul' },
  { id: 'achromatopsia', label: 'Acromatopsia', desc: 'Escala de grises' },
];

const SAMPLE = [
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];

export function ColorBlindness() {
  const [type, setType] = useState<ColorBlindnessType>('none');
  const [colors, setColors] = useState(SAMPLE);

  const simulated = useMemo(
    () => colors.map((c) => simulateColorBlindness(c, type)),
    [colors, type]
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Simulador de daltonismo
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Visualiza cómo se perciben los colores bajo diferentes tipos de
          daltonismo.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => setType(t.id)}
            className={cn(
              'rounded-xl px-4 py-2.5 text-left transition-all',
              type === t.id
                ? 'bg-accent text-white shadow-sm'
                : 'border border-app bg-elevated text-muted hover:text-app'
            )}
          >
            <p className="text-sm font-medium">{t.label}</p>
            <p
              className={cn(
                'text-[11px]',
                type === t.id ? 'text-white/70' : 'text-muted'
              )}
            >
              {t.desc}
            </p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm font-semibold">Original</h3>
          <div className="grid grid-cols-4 gap-2">
            {colors.map((c, i) => (
              <div key={i} className="space-y-1">
                <div
                  className="aspect-square rounded-xl border border-app shadow-sm"
                  style={{ backgroundColor: c }}
                />
                <p className="text-center font-mono text-[10px] text-muted">
                  {c.toUpperCase()}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">
            Simulado — {TYPES.find((t) => t.id === type)?.label}
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {simulated.map((c, i) => (
              <div key={i} className="space-y-1">
                <div
                  className="aspect-square rounded-xl border border-app shadow-sm"
                  style={{ backgroundColor: c }}
                />
                <p className="text-center font-mono text-[10px] text-muted">
                  {c.toUpperCase()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-app bg-elevated p-5 shadow-card">
        <h3 className="mb-3 text-sm font-semibold">Paleta personalizada</h3>
        <p className="mb-3 text-xs text-muted">
          Ajusta los colores para simular cómo se verían en tu diseño.
        </p>
        <div className="flex flex-wrap gap-2">
          {colors.map((c, i) => (
            <input
              key={i}
              type="color"
              value={c}
              onChange={(e) => {
                const next = [...colors];
                next[i] = e.target.value;
                setColors(next);
              }}
              className="h-12 w-12 cursor-pointer rounded-lg border border-app p-0.5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Check, X, ArrowLeftRight } from 'lucide-react';
import { getContrast, isLightColor } from '../../lib/color';
import { ColorInput } from '../ColorInput';
import { cn } from '../../lib/utils';

interface ContrastCheckerProps {
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function ContrastChecker({ onToast }: ContrastCheckerProps) {
  const [fg, setFg] = useState('#0F172A');
  const [bg, setBg] = useState('#FFFFFF');

  const result = useMemo(() => {
    try {
      return getContrast(fg, bg);
    } catch {
      return { ratio: 0, aa: false, aaa: false, aaLarge: false, aaaLarge: false };
    }
  }, [fg, bg]);

  const swap = () => {
    setFg(bg);
    setBg(fg);
  };

  const checks = [
    {
      label: 'AA — Texto normal',
      desc: 'Contraste mínimo 4.5:1',
      pass: result.aa,
      required: '4.5:1',
    },
    {
      label: 'AAA — Texto normal',
      desc: 'Contraste mejorado 7:1',
      pass: result.aaa,
      required: '7:1',
    },
    {
      label: 'AA — Texto grande',
      desc: '≥ 18pt o 14pt negrita · 3:1',
      pass: result.aaLarge,
      required: '3:1',
    },
    {
      label: 'AAA — Texto grande',
      desc: '≥ 18pt o 14pt negrita · 4.5:1',
      pass: result.aaaLarge,
      required: '4.5:1',
    },
  ];

  const ratioColor =
    result.ratio >= 7
      ? 'text-green-600 dark:text-green-400'
      : result.ratio >= 4.5
        ? 'text-emerald-600 dark:text-emerald-400'
        : result.ratio >= 3
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400';

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Contraste WCAG</h2>
        <p className="mt-1.5 text-sm text-muted">
          Comprueba el ratio de contraste entre texto y fondo según las pautas WCAG 2.1.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-5 rounded-2xl border border-app bg-elevated p-6 shadow-card">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                Color de texto (primer plano)
              </label>
              <ColorInput value={fg} onChange={setFg} />
            </div>

            <div className="flex justify-center">
              <button
                onClick={swap}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-app bg-app text-muted transition-colors hover:text-app"
                title="Intercambiar colores"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                Color de fondo
              </label>
              <ColorInput value={bg} onChange={setBg} />
            </div>
          </div>

          {/* Ratio display */}
          <div className="rounded-xl bg-app p-5 text-center">
            <p className={cn('text-4xl font-bold tracking-tight tabular-nums', ratioColor)}>
              {result.ratio.toFixed(2)}
              <span className="text-lg font-semibold text-muted"> : 1</span>
            </p>
            <p className="mt-1 text-sm text-muted">Ratio de contraste</p>
          </div>

          {/* Pass / Fail list */}
          <div className="space-y-2">
            {checks.map((c) => (
              <div
                key={c.label}
                className={cn(
                  'flex items-center justify-between rounded-xl px-3.5 py-3 transition-colors',
                  c.pass ? 'bg-green-500/10' : 'bg-red-500/10'
                )}
              >
                <div>
                  <p className="text-sm font-medium">{c.label}</p>
                  <p className="text-[11px] text-muted">{c.desc}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted">{c.required}</span>
                  {c.pass ? (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500/20">
                      <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                    </div>
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/20">
                      <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live preview */}
        <div className="space-y-4">
          <div
            className="rounded-2xl border border-app p-8 shadow-card transition-colors"
            style={{ backgroundColor: bg, color: fg }}
          >
            <p className="text-2xl font-bold leading-tight">Texto de ejemplo</p>
            <p className="mt-4 text-base leading-relaxed">
              Este párrafo simula texto normal (16px). El contraste entre el color del
              texto y el fondo determina si el contenido es legible para la mayoría de
              las personas, incluyendo quienes tienen baja visión.
            </p>
            <p className="mt-4 text-sm leading-relaxed">
              Texto más pequeño (14px). También es importante verificar el contraste en
              tamaños reducidos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: fg,
                  color: isLightColor(fg) ? '#000000' : '#ffffff',
                }}
              >
                Botón primario
              </button>
              <button
                className="rounded-lg border-2 px-4 py-2 text-sm font-semibold"
                style={{ borderColor: fg, color: fg }}
              >
                Botón secundario
              </button>
            </div>
          </div>

          {/* Quick reference */}
          <div className="rounded-2xl border border-app bg-elevated p-5 shadow-card">
            <h3 className="mb-3 text-sm font-semibold">Referencia rápida WCAG 2.1</h3>
            <div className="space-y-2 text-sm text-muted">
              <div className="flex justify-between">
                <span>AA Texto normal</span>
                <span className="font-mono">≥ 4.5 : 1</span>
              </div>
              <div className="flex justify-between">
                <span>AAA Texto normal</span>
                <span className="font-mono">≥ 7.0 : 1</span>
              </div>
              <div className="flex justify-between">
                <span>AA Texto grande (≥18pt / 14pt bold)</span>
                <span className="font-mono">≥ 3.0 : 1</span>
              </div>
              <div className="flex justify-between">
                <span>AAA Texto grande</span>
                <span className="font-mono">≥ 4.5 : 1</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

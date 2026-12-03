import { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Save, Copy, Check } from 'lucide-react';
import { randomColor } from '../../lib/color';
import {
  getAllGradients,
  saveGradient,
  deleteGradient,
} from '../../lib/storage';
import { generateId, copyToClipboard, cn } from '../../lib/utils';
import type { Gradient, GradientStop } from '../../types';

function generateGradientCSS(
  stops: GradientStop[],
  type: 'linear' | 'radial',
  angle: number
): string {
  const stopStr = stops
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((s) => `${s.color} ${s.position}%`)
    .join(', ');
  if (type === 'radial') return `radial-gradient(circle, ${stopStr})`;
  return `linear-gradient(${angle}deg, ${stopStr})`;
}

interface GradientToolProps {
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function GradientTool({ onToast }: GradientToolProps) {
  const [stops, setStops] = useState<GradientStop[]>([
    { color: '#6366F1', position: 0 },
    { color: '#EC4899', position: 100 },
  ]);
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(90);
  const [saved, setSaved] = useState<Gradient[]>([]);
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

  const css = useMemo(
    () => generateGradientCSS(stops, type, angle),
    [stops, type, angle]
  );

  useEffect(() => {
    getAllGradients().then(setSaved);
  }, []);

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    setStops((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...patch } : s))
    );
  };

  const addStop = () => {
    if (stops.length >= 6) return;
    const mid = Math.round(
      (stops[0].position + stops[stops.length - 1].position) / 2
    );
    setStops((prev) =>
      [...prev, { color: randomColor(), position: mid }].sort(
        (a, b) => a.position - b.position
      )
    );
  };

  const removeStop = (index: number) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    const g: Gradient = {
      id: generateId(),
      name: name.trim(),
      type,
      angle,
      stops: [...stops],
      createdAt: Date.now(),
    };
    await saveGradient(g);
    setSaved((prev) => [g, ...prev]);
    setName('');
    onToast?.('Degradado guardado', 'success');
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(`background: ${css};`);
    if (ok) {
      setCopied(true);
      onToast?.('CSS copiado', 'success');
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Degradados</h2>
        <p className="mt-1.5 text-sm text-muted">
          Crea degradados lineales y radiales personalizados.
        </p>
      </div>

      {/* Preview */}
      <div
        className="h-48 rounded-2xl border border-app shadow-card transition-all sm:h-56"
        style={{ background: css }}
      />

      <div className="grid gap-6 rounded-2xl border border-app bg-elevated p-5 shadow-card md:grid-cols-2">
        <div className="space-y-5">
          <div className="flex gap-2">
            {(['linear', 'radial'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all',
                  type === t
                    ? 'bg-accent text-white shadow-sm'
                    : 'bg-app text-muted hover:text-app'
                )}
              >
                {t === 'linear' ? 'Lineal' : 'Radial'}
              </button>
            ))}
          </div>

          {type === 'linear' && (
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
                Ángulo
                <span className="font-mono tabular-nums">{angle}°</span>
              </label>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => setAngle(+e.target.value)}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-app accent-[rgb(var(--accent))]"
              />
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted">Paradas de color</p>
              <button
                onClick={addStop}
                disabled={stops.length >= 6}
                className="flex items-center gap-1 text-xs font-medium text-accent hover:underline disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> Añadir
              </button>
            </div>
            {stops.map((stop, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) => updateStop(i, { color: e.target.value })}
                  className="h-9 w-10 cursor-pointer rounded-lg border border-app p-0.5"
                />
                <input
                  type="text"
                  value={stop.color.toUpperCase()}
                  onChange={(e) => updateStop(i, { color: e.target.value })}
                  className="w-24 rounded-lg border border-app bg-app px-2 py-1.5 font-mono text-xs outline-none focus:border-accent"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) => updateStop(i, { position: +e.target.value })}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-app accent-[rgb(var(--accent))]"
                />
                <span className="w-8 text-right font-mono text-xs text-muted tabular-nums">
                  {stop.position}%
                </span>
                <button
                  onClick={() => removeStop(i)}
                  disabled={stops.length <= 2}
                  className="rounded p-1 text-muted hover:text-red-500 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">CSS</label>
            <div className="relative">
              <pre className="overflow-x-auto rounded-xl border border-app bg-app p-3 font-mono text-xs leading-relaxed">
                background: {css};
              </pre>
              <button
                onClick={handleCopy}
                className="absolute right-2 top-2 rounded-md bg-elevated p-1.5 text-muted shadow-sm hover:text-app"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-green-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Nombre del degradado..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="h-10 flex-1 rounded-lg border border-app bg-app px-3 text-sm outline-none focus:border-accent"
            />
            <button
              onClick={handleSave}
              disabled={!name.trim()}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-40"
            >
              <Save className="h-4 w-4" />
              Guardar
            </button>
          </div>
        </div>
      </div>

      {saved.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Degradados guardados</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {saved.map((g) => (
              <div
                key={g.id}
                className="overflow-hidden rounded-xl border border-app bg-elevated shadow-card"
              >
                <div
                  className="h-20 cursor-pointer"
                  style={{
                    background: generateGradientCSS(g.stops, g.type, g.angle),
                  }}
                  onClick={() => {
                    setStops(g.stops);
                    setType(g.type);
                    setAngle(g.angle);
                  }}
                  title="Cargar"
                />
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm font-medium">{g.name}</span>
                  <button
                    onClick={async () => {
                      await deleteGradient(g.id);
                      setSaved((prev) => prev.filter((x) => x.id !== g.id));
                      onToast?.('Degradado eliminado', 'info');
                    }}
                    className="rounded p-1 text-muted hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

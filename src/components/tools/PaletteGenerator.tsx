import { useState, useEffect, useCallback } from 'react';
import { Save, Trash2, Sparkles, Lock, Unlock, RefreshCw, Image } from 'lucide-react';
import { generatePalette, randomColor } from '../../lib/color';
import { ColorSwatch } from '../ColorSwatch';
import { ColorInput } from '../ColorInput';
import {
  getAllPalettes,
  savePalette,
  deletePalette,
  addFavorite,
  removeFavorite,
  getFavorites,
} from '../../lib/storage';
import { generateId, cn, downloadPalettePng } from '../../lib/utils';
import type { Palette, PaletteType } from '../../types';

const PALETTE_TYPES: { id: PaletteType; label: string; desc: string }[] = [
  { id: 'complementary', label: 'Complementaria', desc: 'Colores opuestos en el círculo' },
  { id: 'analogous', label: 'Análoga', desc: 'Colores vecinos' },
  { id: 'monochromatic', label: 'Monocromática', desc: 'Variaciones de un mismo tono' },
  { id: 'triadic', label: 'Triádica', desc: 'Tres colores equidistantes' },
  { id: 'tetradic', label: 'Tetrádica', desc: 'Cuatro colores en rectángulo' },
  { id: 'split-complementary', label: 'Comp. dividida', desc: 'Base + dos adyacentes al opuesto' },
];

interface PaletteGeneratorProps {
  onCopy?: (message: string) => void;
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function PaletteGenerator({ onCopy, onToast }: PaletteGeneratorProps) {
  const [baseColor, setBaseColor] = useState('#6366F1');
  const [type, setType] = useState<PaletteType>('analogous');
  const [count, setCount] = useState(5);
  const [colors, setColors] = useState<string[]>([]);
  const [locked, setLocked] = useState<boolean[]>([]);
  const [saved, setSaved] = useState<Palette[]>([]);
  const [name, setName] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const regenerate = useCallback(
    (base: string, paletteType: PaletteType, num: number, currentLocked: boolean[], currentColors: string[]) => {
      const generated = generatePalette(base, paletteType, num);
      // Respect locked colors
      const next = generated.map((c, i) =>
        currentLocked[i] && currentColors[i] ? currentColors[i] : c
      );
      // Adjust length
      while (next.length < num) next.push(randomColor());
      setColors(next.slice(0, num));
      setLocked((prev) => {
        const arr = [...prev];
        while (arr.length < num) arr.push(false);
        return arr.slice(0, num);
      });
    },
    []
  );

  // Initial + when type/count/base changes (unlocked)
  useEffect(() => {
    regenerate(baseColor, type, count, locked, colors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseColor, type, count]);

  useEffect(() => {
    getAllPalettes().then(setSaved);
    getFavorites().then((favs) =>
      setFavorites(new Set(favs.map((f) => f.color.toLowerCase())))
    );
  }, []);

  const handleSave = async () => {
    if (!name.trim() || colors.length === 0) return;
    setSaving(true);
    const palette: Palette = {
      id: generateId(),
      name: name.trim(),
      colors: [...colors],
      type,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await savePalette(palette);
    setSaved((prev) => [palette, ...prev]);
    setName('');
    setSaving(false);
    onToast?.('Paleta guardada', 'success');
  };

  const handleDelete = async (id: string) => {
    await deletePalette(id);
    setSaved((prev) => prev.filter((p) => p.id !== id));
    onToast?.('Paleta eliminada', 'info');
  };

  const toggleLock = (index: number) => {
    setLocked((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const updateColor = (index: number, hex: string) => {
    setColors((prev) => {
      const next = [...prev];
      next[index] = hex;
      return next;
    });
  };

  const toggleFavorite = async (color: string) => {
    const key = color.toLowerCase();
    if (favorites.has(key)) {
      await removeFavorite(key);
      setFavorites((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    } else {
      await addFavorite(color);
      setFavorites((prev) => new Set(prev).add(key));
    }
  };

  const shuffleUnlocked = () => {
    regenerate(randomColor(), type, count, locked, colors);
    setBaseColor(randomColor());
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Generador de paletas</h2>
        <p className="mt-1.5 text-sm text-muted">
          Crea armonías de color profesionales a partir de un color base.
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-app bg-elevated p-5 shadow-card space-y-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Color base</label>
            <ColorInput value={baseColor} onChange={setBaseColor} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Colores</label>
            <div className="flex items-center gap-1 rounded-lg border border-app bg-app p-1">
              {[3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={cn(
                    'h-8 w-8 rounded-md text-sm font-medium transition-all',
                    count === n
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-muted hover:text-app'
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={shuffleUnlocked}
            className="flex h-10 items-center gap-2 rounded-xl bg-app px-4 text-sm font-medium text-muted transition-colors hover:text-app"
          >
            <Sparkles className="h-4 w-4" />
            Aleatorio
          </button>
        </div>

        {/* Harmony types */}
        <div>
          <label className="mb-2 block text-xs font-medium text-muted">Tipo de armonía</label>
          <div className="flex flex-wrap gap-1.5">
            {PALETTE_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setType(t.id)}
                title={t.desc}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                  type === t.id
                    ? 'bg-accent text-white shadow-sm'
                    : 'bg-app text-muted hover:text-app'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generated palette - large swatches */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">Paleta generada</h3>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Nombre de la paleta..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="h-9 w-48 rounded-lg border border-app bg-app px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <button
              onClick={handleSave}
              disabled={!name.trim() || saving}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar
            </button>
            <button
              onClick={() => {
                if (colors.length === 0) return;
                const slug = (name.trim() || 'palette')
                  .toLowerCase()
                  .replace(/\s+/g, '-');
                downloadPalettePng(colors, `${slug}.png`);
                onToast?.('PNG descargado', 'success');
              }}
              disabled={colors.length === 0}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-app px-3.5 text-sm font-medium text-muted transition-colors hover:text-app disabled:opacity-40"
              title="Descargar PNG"
            >
              <Image className="h-3.5 w-3.5" />
              PNG
            </button>
          </div>
        </div>

        {/* Big color strip */}
        <div className="overflow-hidden rounded-2xl border border-app shadow-card">
          <div className="flex h-28 sm:h-36">
            {colors.map((c, i) => (
              <div
                key={`${c}-${i}`}
                className="group relative flex-1 transition-all hover:flex-[1.3]"
                style={{ backgroundColor: c }}
              >
                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-black/50 to-transparent pb-2.5 pt-8 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="font-mono text-[11px] font-medium text-white drop-shadow">
                    {c.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Individual swatches with lock + edit */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {colors.map((c, i) => (
            <div key={`swatch-${i}`} className="space-y-2">
              <ColorSwatch
                color={c}
                size="lg"
                onFavorite={() => toggleFavorite(c)}
                isFavorite={favorites.has(c.toLowerCase())}
                onCopy={() => onCopy?.('Color copiado')}
              />
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => toggleLock(i)}
                  title={locked[i] ? 'Desbloquear' : 'Bloquear'}
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
                    locked[i]
                      ? 'bg-accent/15 text-accent'
                      : 'bg-app text-muted hover:text-app'
                  )}
                >
                  {locked[i] ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5" />
                  )}
                </button>
                <input
                  type="color"
                  value={c}
                  onChange={(e) => updateColor(i, e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded-md border border-app p-0.5"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved palettes */}
      {saved.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold">Paletas guardadas</h3>
          <div className="space-y-3">
            {saved.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden rounded-2xl border border-app bg-elevated shadow-card"
              >
                <div className="flex h-16">
                  {p.colors.map((c, i) => (
                    <div
                      key={i}
                      className="flex-1"
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-[11px] text-muted">
                      {PALETTE_TYPES.find((t) => t.id === p.type)?.label || p.type}
                      {' · '}
                      {p.colors.length} colores
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setColors(p.colors);
                        setType(p.type);
                        setBaseColor(p.colors[0]);
                        setCount(p.colors.length);
                        setLocked(p.colors.map(() => false));
                      }}
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-app hover:text-app"
                      title="Cargar"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                      title="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

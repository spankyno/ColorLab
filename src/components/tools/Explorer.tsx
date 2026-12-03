import { useState, useMemo } from 'react';
import chroma from 'chroma-js';
import { ColorSwatch } from '../ColorSwatch';
import { ColorInput } from '../ColorInput';
import { getContrast } from '../../lib/color';

interface ExplorerProps {
  onCopy?: (message: string) => void;
}

export function Explorer({ onCopy }: ExplorerProps) {
  const [colorA, setColorA] = useState('#6366F1');
  const [colorB, setColorB] = useState('#EC4899');

  const stats = useMemo(() => {
    try {
      const deltaE = Math.round(chroma.deltaE(colorA, colorB) * 10) / 10;
      const contrast = getContrast(colorA, colorB);
      const mix = chroma.mix(colorA, colorB, 0.5, 'lab').hex();
      const scale = chroma
        .scale([colorA, colorB])
        .mode('lab')
        .colors(7);
      return { deltaE, contrast, mix, scale };
    } catch {
      return {
        deltaE: 0,
        contrast: { ratio: 0 },
        mix: colorA,
        scale: [colorA, colorB],
      };
    }
  }, [colorA, colorB]);

  const deltaLabel =
    stats.deltaE < 1
      ? 'Indistinguibles'
      : stats.deltaE < 3
        ? 'Muy similares'
        : stats.deltaE < 10
          ? 'Perceptibles'
          : 'Muy diferentes';

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Explorador de colores
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Compara dos colores, calcula la diferencia perceptual (ΔE), el
          contraste y genera escalas intermedias.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <label className="text-xs font-medium text-muted">Color A</label>
          <ColorInput value={colorA} onChange={setColorA} />
          <ColorSwatch
            color={colorA}
            size="xl"
            onCopy={() => onCopy?.('Color copiado')}
          />
        </div>
        <div className="space-y-3">
          <label className="text-xs font-medium text-muted">Color B</label>
          <ColorInput value={colorB} onChange={setColorB} />
          <ColorSwatch
            color={colorB}
            size="xl"
            onCopy={() => onCopy?.('Color copiado')}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-app bg-elevated p-5 text-center shadow-card">
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {stats.deltaE}
          </p>
          <p className="mt-1 text-sm text-muted">ΔE (CIE76)</p>
          <p className="mt-2 text-xs text-muted">{deltaLabel}</p>
        </div>
        <div className="rounded-2xl border border-app bg-elevated p-5 text-center shadow-card">
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {stats.contrast.ratio}
            <span className="text-base font-semibold text-muted"> : 1</span>
          </p>
          <p className="mt-1 text-sm text-muted">Contraste</p>
        </div>
        <div className="rounded-2xl border border-app bg-elevated p-5 text-center shadow-card">
          <div
            className="mx-auto mb-2 h-10 w-10 rounded-full border border-app"
            style={{ backgroundColor: stats.mix }}
          />
          <p className="font-mono text-sm font-medium">
            {stats.mix.toUpperCase()}
          </p>
          <p className="mt-1 text-xs text-muted">Mezcla 50% (LAB)</p>
        </div>
      </div>

      {/* Intermediate scale */}
      <div>
        <h3 className="mb-3 text-sm font-semibold">Escala intermedia</h3>
        <div className="overflow-hidden rounded-2xl border border-app shadow-card">
          <div className="flex h-20">
            {stats.scale.map((c, i) => (
              <div
                key={i}
                className="group relative flex-1 transition-all hover:flex-[1.4]"
                style={{ backgroundColor: c }}
              >
                <span className="absolute inset-x-0 bottom-1 text-center font-mono text-[10px] text-white/90 opacity-0 drop-shadow transition-opacity group-hover:opacity-100">
                  {c.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

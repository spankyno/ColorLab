import { useState, useEffect, useMemo } from 'react';
import { Download, Copy, Check, Image } from 'lucide-react';
import { getAllPalettes } from '../../lib/storage';
import type { Palette } from '../../types';
import { copyToClipboard, cn, downloadPalettePng } from '../../lib/utils';

type ExportFormat = 'css' | 'scss' | 'json' | 'tailwind' | 'png';

interface ExportToolProps {
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function ExportTool({ onToast }: ExportToolProps) {
  const [palettes, setPalettes] = useState<Palette[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [format, setFormat] = useState<ExportFormat>('css');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllPalettes().then((p) => {
      setPalettes(p);
      if (p.length > 0) setSelected(p[0].id);
      setLoading(false);
    });
  }, []);

  const palette = palettes.find((p) => p.id === selected);

  const content = useMemo(() => {
    if (!palette) return '';
    const slug = palette.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    switch (format) {
      case 'css':
        return `:root {\n${palette.colors
          .map((c, i) => `  --color-${slug}-${i + 1}: ${c};`)
          .join('\n')}\n}`;
      case 'scss':
        return palette.colors
          .map((c, i) => `$color-${slug}-${i + 1}: ${c};`)
          .join('\n');
      case 'json':
        return JSON.stringify(
          {
            name: palette.name,
            type: palette.type,
            colors: palette.colors,
          },
          null,
          2
        );
      case 'tailwind':
        return `// tailwind.config / @theme\n'${slug}': {\n${palette.colors
          .map((c, i) => `  ${i + 1}: '${c}',`)
          .join('\n')}\n}`;
      default:
        return '';
    }
  }, [palette, format]);

  const handleCopy = async () => {
    if (format === 'png' || !content) return;
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopied(true);
      onToast?.('Código copiado', 'success');
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleDownload = () => {
    if (!palette) return;
    const slug = palette.name.toLowerCase().replace(/\s+/g, '-');
    if (format === 'png') {
      downloadPalettePng(palette.colors, `${slug}.png`);
      onToast?.('PNG descargado', 'success');
      return;
    }
    if (!content) return;
    const ext =
      format === 'json' ? 'json' : format === 'scss' ? 'scss' : 'css';
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('Archivo descargado', 'success');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl py-20 text-center text-sm text-muted">
        Cargando paletas…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Exportar</h2>
        <p className="mt-1.5 text-sm text-muted">
          Exporta tus paletas guardadas en CSS, SCSS, JSON, Tailwind o PNG.
        </p>
      </div>

      {palettes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-app py-16 text-center text-sm text-muted">
          No hay paletas guardadas.
          <br />
          <span className="text-xs">
            Crea y guarda una en el Generador de paletas.
          </span>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          {/* Palette list */}
          <div className="space-y-1.5">
            <p className="mb-2 text-xs font-medium text-muted">Paleta</p>
            {palettes.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                  selected === p.id
                    ? 'bg-accent/10 text-accent'
                    : 'text-muted hover:bg-app hover:text-app'
                )}
              >
                <div className="flex shrink-0 gap-0.5">
                  {p.colors.slice(0, 4).map((c, i) => (
                    <div
                      key={i}
                      className="h-3.5 w-3.5 rounded-full border border-black/5"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <span className="truncate font-medium">{p.name}</span>
              </button>
            ))}
          </div>

          {/* Export panel */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['css', 'CSS Variables'],
                  ['scss', 'SCSS'],
                  ['json', 'JSON'],
                  ['tailwind', 'Tailwind'],
                  ['png', 'PNG'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setFormat(id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                    format === id
                      ? 'bg-accent text-white shadow-sm'
                      : 'bg-app text-muted hover:text-app'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {format === 'png' && palette ? (
              <div className="overflow-hidden rounded-xl border border-app">
                <div className="flex h-28">
                  {palette.colors.map((c, i) => (
                    <div
                      key={i}
                      className="relative flex-1"
                      style={{ backgroundColor: c }}
                    >
                      <span className="absolute inset-x-0 bottom-2 text-center font-mono text-[10px] text-white/90 drop-shadow">
                        {c.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="bg-app px-3 py-2 text-xs text-muted">
                  Vista previa del PNG (1200×240 px con códigos HEX)
                </p>
              </div>
            ) : (
              <pre className="max-h-80 overflow-auto rounded-xl border border-app bg-app p-4 font-mono text-xs leading-relaxed scrollbar-thin">
                {content}
              </pre>
            )}

            <div className="flex gap-2">
              {format !== 'png' && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 rounded-lg bg-app px-4 py-2 text-sm font-medium transition-colors hover:text-app"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  Copiar
                </button>
              )}
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                {format === 'png' ? (
                  <Image className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {format === 'png' ? 'Descargar PNG' : 'Descargar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useMemo } from 'react';
import chroma from 'chroma-js';
import { Copy, Check, Download } from 'lucide-react';
import { ColorInput } from '../ColorInput';
import { copyToClipboard, cn } from '../../lib/utils';
import { isLightColor } from '../../lib/color';

interface DesignTokensProps {
  onToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function DesignTokens({ onToast }: DesignTokensProps) {
  const [base, setBase] = useState('#6366F1');
  const [name, setName] = useState('brand');
  const [copied, setCopied] = useState(false);

  const scale = useMemo(() => {
    try {
      const colors = chroma
        .scale([chroma(base).brighten(2.8), base, chroma(base).darken(2.8)])
        .mode('lch')
        .colors(11);
      const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
      return steps.map((step, i) => ({ step, color: colors[i] }));
    } catch {
      return [];
    }
  }, [base]);

  const css = useMemo(() => {
    if (!scale.length) return '';
    const lines = scale.map(
      (s) => `  --color-${name}-${s.step}: ${s.color};`
    );
    return `:root {\n${lines.join('\n')}\n}`;
  }, [scale, name]);

  const json = useMemo(() => {
    if (!scale.length) return '';
    const obj: Record<string, Record<string, string>> = {
      [name]: Object.fromEntries(scale.map((s) => [String(s.step), s.color])),
    };
    return JSON.stringify(obj, null, 2);
  }, [scale, name]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(css);
    if (ok) {
      setCopied(true);
      onToast?.('CSS copiado', 'success');
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}-tokens.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('JSON descargado', 'success');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Design Tokens</h2>
        <p className="mt-1.5 text-sm text-muted">
          Genera escalas de color y variables listas para sistemas de diseño.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-app bg-elevated p-5 shadow-card">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Color base
          </label>
          <ColorInput value={base} onChange={setBase} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Nombre del token
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) =>
              setName(
                e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
              )
            }
            className="h-10 w-40 rounded-lg border border-app bg-app px-3 text-sm outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Scale preview */}
      <div className="overflow-hidden rounded-2xl border border-app shadow-card">
        <div className="flex">
          {scale.map((s) => (
            <div
              key={s.step}
              className="group relative flex-1 transition-all hover:flex-[1.35]"
              style={{ backgroundColor: s.color }}
            >
              <div className="flex h-24 flex-col items-center justify-end pb-2 opacity-0 transition-opacity group-hover:opacity-100">
                <span
                  className={cn(
                    'text-[10px] font-semibold',
                    isLightColor(s.color) ? 'text-black/70' : 'text-white/90'
                  )}
                >
                  {s.step}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex border-t border-app bg-elevated">
          {scale.map((s) => (
            <div
              key={s.step}
              className="flex-1 py-2 text-center font-mono text-[10px] text-muted"
            >
              {s.step}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-muted">CSS Variables</p>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-accent hover:underline"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Copiar
            </button>
          </div>
          <pre className="max-h-64 overflow-auto rounded-xl border border-app bg-app p-4 font-mono text-xs scrollbar-thin">
            {css}
          </pre>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-muted">JSON Tokens</p>
            <button
              onClick={handleDownloadJson}
              className="flex items-center gap-1 text-xs text-accent hover:underline"
            >
              <Download className="h-3.5 w-3.5" />
              Descargar
            </button>
          </div>
          <pre className="max-h-64 overflow-auto rounded-xl border border-app bg-app p-4 font-mono text-xs scrollbar-thin">
            {json}
          </pre>
        </div>
      </div>
    </div>
  );
}

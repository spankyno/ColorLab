import { useState } from 'react';
import { Check, Copy, Heart } from 'lucide-react';
import { cn, copyToClipboard } from '../lib/utils';
import { isLightColor } from '../lib/color';

interface ColorSwatchProps {
  color: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showHex?: boolean;
  label?: string;
  onClick?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  className?: string;
  onCopy?: (color: string) => void;
}

const sizeClasses = {
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-full',
  xl: 'h-28 w-full',
};

export function ColorSwatch({
  color,
  size = 'md',
  showHex = true,
  label,
  onClick,
  onFavorite,
  isFavorite = false,
  className,
  onCopy,
}: ColorSwatchProps) {
  const [copied, setCopied] = useState(false);
  const light = isLightColor(color);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(color.toUpperCase());
    if (ok) {
      setCopied(true);
      onCopy?.(color);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <div
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border border-app bg-elevated shadow-card transition-all duration-200',
        onClick && 'cursor-pointer hover:shadow-card-hover hover:-translate-y-0.5',
        className
      )}
      onClick={onClick}
    >
      <div
        className={cn('relative', sizeClasses[size])}
        style={{ backgroundColor: color }}
      >
        {/* Hover actions */}
        <div className="absolute inset-0 flex items-start justify-end gap-1 p-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <button
            onClick={handleCopy}
            className={cn(
              'rounded-md p-1.5 backdrop-blur-sm transition-colors',
              light
                ? 'bg-black/10 text-black/70 hover:bg-black/20'
                : 'bg-white/20 text-white/90 hover:bg-white/30'
            )}
            title="Copiar"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          {onFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFavorite();
              }}
              className={cn(
                'rounded-md p-1.5 backdrop-blur-sm transition-colors',
                light
                  ? 'bg-black/10 text-black/70 hover:bg-black/20'
                  : 'bg-white/20 text-white/90 hover:bg-white/30',
                isFavorite && (light ? 'text-red-600' : 'text-red-400')
              )}
              title={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            >
              <Heart className={cn('h-3.5 w-3.5', isFavorite && 'fill-current')} />
            </button>
          )}
        </div>
      </div>

      {(showHex || label) && (
        <div className="px-2.5 py-2">
          {label && (
            <p className="truncate text-[11px] font-medium text-muted">{label}</p>
          )}
          {showHex && (
            <p className="font-mono text-xs font-medium tracking-wide">
              {color.toUpperCase()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

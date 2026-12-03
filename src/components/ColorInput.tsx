import { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { isValidColor, parseColor } from '../lib/color';

interface ColorInputProps {
  value: string;
  onChange: (hex: string) => void;
  className?: string;
  showPicker?: boolean;
  size?: 'sm' | 'md';
}

export function ColorInput({
  value,
  onChange,
  className,
  showPicker = true,
  size = 'md',
}: ColorInputProps) {
  const [input, setInput] = useState(value.toUpperCase());
  const [error, setError] = useState(false);

  useEffect(() => {
    setInput(value.toUpperCase());
    setError(false);
  }, [value]);

  const handleChange = (raw: string) => {
    setInput(raw);
    const cleaned = raw.trim();
    if (isValidColor(cleaned)) {
      const c = parseColor(cleaned);
      if (c) {
        onChange(c.hex());
        setError(false);
      }
    } else {
      setError(cleaned.length > 2);
    }
  };

  const handleBlur = () => {
    if (!isValidColor(input)) {
      setInput(value.toUpperCase());
      setError(false);
    }
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {showPicker && (
        <label className="relative shrink-0 cursor-pointer">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <div
            className={cn(
              'rounded-lg border border-app shadow-sm transition-transform hover:scale-105',
              size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
            )}
            style={{ backgroundColor: value }}
          />
        </label>
      )}
      <input
        type="text"
        value={input}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        spellCheck={false}
        className={cn(
          'font-mono tracking-wide outline-none transition-colors',
          'rounded-lg border bg-app px-3',
          'focus:border-accent focus:ring-2 focus:ring-accent/20',
          error ? 'border-red-400' : 'border-app',
          size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm',
          'w-full min-w-0'
        )}
        placeholder="#000000"
      />
    </div>
  );
}

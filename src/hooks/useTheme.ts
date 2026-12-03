import { useState, useEffect, useCallback } from 'react';
import { getSetting, setSetting } from '../lib/storage';

export type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolved, setResolved] = useState<'light' | 'dark'>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getSetting<Theme>('theme', 'system').then((t) => {
      setThemeState(t);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const isDark = theme === 'dark' || (theme === 'system' && media.matches);
      setResolved(isDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', isDark);
    };

    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme, ready]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    setSetting('theme', t);
  }, []);

  return { theme, resolved, setTheme, ready };
}

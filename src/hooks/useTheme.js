import { useCallback, useEffect, useState } from 'react';

const getSystemTheme = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function useTheme() {
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('theme') || 'system'; } catch { return 'system'; }
  });

  useEffect(() => {
    const apply = () => {
      const resolved = mode === 'system' ? getSystemTheme() : mode;
      document.documentElement.dataset.theme = resolved;
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => mode === 'system' && apply();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [mode]);

  const cycle = useCallback(() => {
    const next = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.add('theme-anim');
    window.setTimeout(() => document.documentElement.classList.remove('theme-anim'), 350);
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
    setMode(next);
  }, [mode]);

  const resolved = mode === 'system' ? (typeof window !== 'undefined' ? getSystemTheme() : 'light') : mode;
  return { mode, resolved, cycle };
}

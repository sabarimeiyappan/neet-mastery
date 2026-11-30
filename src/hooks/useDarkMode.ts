import { useCallback, useEffect, useState } from 'react';

const KEY = 'neet_dark_mode';

export function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try { return localStorage.getItem(KEY) === 'true'; } catch { return false; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try { localStorage.setItem(KEY, String(isDark)); } catch { /* ignore */ }
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((p) => !p), []);
  return { isDark, toggle };
}

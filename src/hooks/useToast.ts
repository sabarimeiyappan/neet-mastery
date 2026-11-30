import { useCallback, useEffect, useRef, useState } from 'react';
import type { Notify, ToastType } from '../types/app';

export function useToast() {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify: Notify = useCallback((message, type = 'info') => {
    setToast({ message, type });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { toast, notify };
}

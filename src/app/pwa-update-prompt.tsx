import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { toast } from 'sonner';

export function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    if (!needRefresh) return;
    toast.info('Updating to the latest version…', { duration: 2500 });
    const timer = setTimeout(() => {
      void updateServiceWorker(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [needRefresh, updateServiceWorker]);

  return null;
}

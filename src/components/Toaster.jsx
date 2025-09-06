import { useEffect } from 'react';
import { useToastsState } from './ToastProvider.jsx';

export default function Toaster() {
  const { toasts, remove } = useToastsState();

  useEffect(() => {
    const timers = toasts.map((t) => setTimeout(() => remove(t.id), 3000));
    return () => timers.forEach(clearTimeout);
  }, [toasts, remove]);

  return (
    <div
      role='region'
      aria-label='Notifications'
      aria-live='polite'
      className='pointer-events-none fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-start sm:justify-end'>
      <div className='space-y-2'>
        {toasts.map((t) => (
          <div
            key={t.id}
            className='pointer-events-auto rounded-md border bg-white px-3 py-2 shadow'>
            <span className='text-sm'>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

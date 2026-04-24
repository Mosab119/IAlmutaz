'use client';
import * as React from 'react';

interface ToastMessage {
  id: number;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
}

const ToastContext = React.createContext<{ toast: (m: Omit<ToastMessage, 'id'>) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  const toast = React.useCallback((m: Omit<ToastMessage, 'id'>) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, ...m }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 end-4 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-md border bg-popover p-3 shadow-md max-w-sm ${
              t.variant === 'destructive' ? 'border-destructive/40' : t.variant === 'success' ? 'border-emerald-600/40' : ''
            }`}
          >
            {t.title && <div className="font-medium text-sm">{t.title}</div>}
            {t.description && <div className="text-sm text-muted-foreground">{t.description}</div>}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) return { toast: () => {} };
  return ctx;
}

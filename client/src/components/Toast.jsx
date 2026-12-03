import { createContext, useCallback, useContext, useState } from 'react';

const ToastCtx = createContext(() => {});

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setItems((p) => [...p, { id, message, type }]);
    setTimeout(() => setItems((p) => p.filter((i) => i.id !== id)), 4500);
  }, []);
  const color = { success: 'bg-pink-600', error: 'bg-red-600', info: 'bg-slate-800', warning: 'bg-amber-500' };
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div aria-live="polite" className="no-print fixed bottom-4 right-4 z-[60] space-y-2">
        {items.map((i) => (
          <div key={i.id} className={`max-w-sm rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${color[i.type]}`}>{i.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

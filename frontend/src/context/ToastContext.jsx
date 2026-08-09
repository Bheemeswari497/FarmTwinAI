import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from 'react-icons/lu';

const ToastContext = createContext(null);

const ICONS = { success: LuCircleCheck, error: LuCircleAlert, info: LuInfo };
const COLORS = {
  success: 'bg-chloro-500/15 text-chloro-500 border-chloro-500/20',
  error: 'bg-alert-500/15 text-alert-500 border-alert-500/20',
  info: 'bg-sensor-500/15 text-sensor-500 border-sensor-500/20',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => dismiss(id), duration);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = ICONS[t.type] || ICONS.info;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-center gap-2.5 pl-3 pr-2 py-2.5 rounded-xl border backdrop-blur-xl shadow-glass max-w-xs text-sm bg-parchment-50/95 dark:bg-loam-900/95 ${COLORS[t.type] || COLORS.info}`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="flex-1 text-loam-950 dark:text-parchment-100">{t.message}</span>
                <button onClick={() => dismiss(t.id)} className="shrink-0 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10">
                  <LuX size={13} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

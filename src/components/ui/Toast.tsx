import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { APP_FAST } from '../../lib/motion';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'warning';
}

export function Toast({ toast }: { toast: ToastMessage | null }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={APP_FAST}
            className={[
              'pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-[0_14px_34px_-12px_rgba(18,59,42,0.45)] ring-1',
              toast.tone === 'warning'
                ? 'bg-brand-orange text-white ring-brand-orange-hover/30'
                : 'bg-brand-green text-brand-cream ring-brand-cream/15',
            ].join(' ')}
          >
            {toast.tone === 'warning' ? (
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-brand-orange" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, RotateCcw, Sparkles } from 'lucide-react';
import { useDeuLiga } from '../../data/DeuLigaContext';
import { APP_FAST, APP_PANEL, APP_SPRING_SNAPPY } from '../../lib/motion';

/**
 * Dock discreto de demonstração flutuante no canto inferior esquerdo.
 * Permite alternar entre Jogador e Dono de Quadra ou resetar os dados da demo
 * sem poluir o Header principal do produto.
 */
export function DemoDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resetDemoData } = useDeuLiga();

  const [minimized, setMinimized] = useState(false);
  const [justReset, setJustReset] = useState(false);

  const isOwnerMode = pathname.startsWith('/painel');

  function handleReset() {
    resetDemoData();
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 1800);
  }

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <AnimatePresence mode="wait" initial={false}>
        {minimized ? (
          <motion.button
            key="dock-collapsed"
            type="button"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={APP_FAST}
            whileTap={{ scale: 0.96 }}
            onClick={() => setMinimized(false)}
            aria-label="Expandir controles de demonstração"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand-cream/20 bg-brand-green/92 px-3.5 py-2 text-xs font-semibold text-brand-cream shadow-[0_12px_28px_-10px_rgba(18,59,42,0.55)] backdrop-blur-md transition-colors hover:bg-brand-green"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-orange" />
            <span>Demo</span>
          </motion.button>
        ) : (
          <motion.div
            key="dock-expanded"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={APP_PANEL}
            className="flex items-center gap-2 rounded-full border border-brand-cream/15 bg-brand-green/92 py-1.5 pl-3.5 pr-1.5 text-brand-cream shadow-[0_14px_34px_-12px_rgba(18,59,42,0.6)] backdrop-blur-md"
          >
            <span className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-sage sm:inline-flex">
              <Sparkles className="h-3 w-3 text-brand-orange" />
              Modo Demo
            </span>

            {/* Switch Jogador | Dono */}
            <div
              role="group"
              aria-label="Alternar perfil de demonstração"
              className="inline-flex rounded-full bg-brand-cream/12 p-0.5"
            >
              {(
                [
                  { id: 'player', label: 'Jogador', to: '/explorar', active: !isOwnerMode },
                  { id: 'owner', label: 'Dono', to: '/painel', active: isOwnerMode },
                ] as const
              ).map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  aria-pressed={profile.active}
                  onClick={() => navigate(profile.to)}
                  className={[
                    'relative cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                    profile.active
                      ? 'text-brand-green'
                      : 'text-brand-cream/80 hover:text-brand-cream',
                  ].join(' ')}
                >
                  {profile.active && (
                    <motion.span
                      layoutId="demoProfileSwitch"
                      transition={APP_SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-brand-cream shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{profile.label}</span>
                </button>
              ))}
            </div>

            {/* Resetar demo */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={APP_FAST}
              onClick={handleReset}
              title="Resetar dados da demonstração"
              aria-label="Resetar dados da demonstração"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-brand-cream/10 text-brand-cream/85 transition-colors hover:bg-brand-cream/20 hover:text-white"
            >
              {justReset ? (
                <Check className="h-3.5 w-3.5 text-brand-orange" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
            </motion.button>

            {/* Minimizar */}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Minimizar barra demo"
              aria-label="Minimizar barra demo"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-brand-cream/70 transition-colors hover:bg-brand-cream/15 hover:text-white"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useEffect, useState, type MouseEvent } from 'react';
import { CalendarCheck2, Clock, Star, Users } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { EASE_OUT_EXPO, SPRING_SNAPPY, scaleIn } from '../../lib/motion';

export type SportModality =
  | 'Society'
  | 'Futsal'
  | 'Beach Tennis'
  | 'Vôlei'
  | 'Basquete';

export interface SportCourtPreview {
  arena: string;
  rating: string;
  details: string;
  players: string;
  freeSlot: string;
  liveSlots: string;
}

export const SPORT_PREVIEWS: Record<SportModality, SportCourtPreview> = {
  Society: {
    arena: 'Arena Parque Central',
    rating: '4,9',
    details: 'Society 7x7 · Grama sintética Pro · A 1,2 km',
    players: '14 jogadores confirmados · sem WhatsApp',
    freeSlot: 'Livre 20h',
    liveSlots: '3 horários hoje',
  },
  Futsal: {
    arena: 'Quadra Vila Olímpica',
    rating: '4,8',
    details: 'Futsal 5x5 · Taco flutuante PU · Coberta',
    players: '10 jogadores confirmados · sem WhatsApp',
    freeSlot: 'Livre 21h',
    liveSlots: '4 horários hoje',
  },
  'Beach Tennis': {
    arena: 'Arena Sol & Areia',
    rating: '5,0',
    details: 'Beach Tennis · Areia fina tratada · LED',
    players: '4 jogadores confirmados · dupla fechada',
    freeSlot: 'Livre 18h30',
    liveSlots: '5 horários hoje',
  },
  Vôlei: {
    arena: 'Centro Esportivo Jardins',
    rating: '4,9',
    details: 'Vôlei 6x6 · Piso emborrachado · Climatizada',
    players: '12 jogadores confirmados · sem WhatsApp',
    freeSlot: 'Livre 19h30',
    liveSlots: '2 horários hoje',
  },
  Basquete: {
    arena: 'Ginásio Street & Hoops',
    rating: '4,9',
    details: 'Basquete 5x5 · Madeira oficial · Coberta',
    players: '10 jogadores confirmados · sem WhatsApp',
    freeSlot: 'Livre 20h30',
    liveSlots: '3 horários hoje',
  },
};

const COURT_SPRING = { stiffness: 140, damping: 22, mass: 0.8 } as const;

interface InteractiveCourtHeroProps {
  selectedSport: SportModality;
}

export function InteractiveCourtHero({ selectedSport }: InteractiveCourtHeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: coarse)');
    const updatePointer = () => setIsCoarsePointer(mediaQuery.matches);
    updatePointer();
    mediaQuery.addEventListener('change', updatePointer);
    return () => mediaQuery.removeEventListener('change', updatePointer);
  }, []);

  const enableMouse3D = !isCoarsePointer && !shouldReduceMotion;
  const enableTouchFloat = isCoarsePointer && !shouldReduceMotion;

  // Coordenadas normalizadas (-0.5 a 0.5) para inclinação 3D e parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, COURT_SPRING);
  const smoothY = useSpring(mouseY, COURT_SPRING);

  // Camada 1: Inclinação da base verde + linhas SVG
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);

  // Camada 2: Parallax sutil dos pins (-8..8, -6..6)
  const pinsX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const pinsY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  // Camada 3: Parallax amplificado dos micro-cards (-14..14, -10..10)
  const cardsX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const cardsY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  // Spotlight radial acompanhando o cursor sobre o gramado
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const spotOpacity = useMotionValue(0);
  const smoothSpotX = useSpring(spotX, { stiffness: 200, damping: 26 });
  const smoothSpotY = useSpring(spotY, { stiffness: 200, damping: 26 });
  const smoothSpotOpacity = useSpring(spotOpacity, { stiffness: 180, damping: 24 });
  const spotlightBackground = useMotionTemplate`radial-gradient(280px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(244, 122, 32, 0.16), transparent 72%)`;

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    if (!enableMouse3D) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;
    mouseX.set(relX - 0.5);
    mouseY.set(relY - 0.5);
    spotX.set(relX * 100);
    spotY.set(relY * 100);
    spotOpacity.set(1);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    spotOpacity.set(0);
  }

  const preview = SPORT_PREVIEWS[selectedSport];

  const lineTransition = (delay = 0.12) => ({
    pathLength: { duration: 1.1, ease: EASE_OUT_EXPO, delay },
    opacity: { duration: 0.22, delay },
  });

  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className="relative mx-auto w-full max-w-[540px] pt-6 pb-2 sm:px-4 sm:pt-8 sm:pb-4 lg:pt-6 lg:pb-2"
    >
      {/* Halo suave de fundo */}
      <div
        className="pointer-events-none absolute inset-6 rounded-[40px] bg-brand-sage/20 blur-2xl"
        aria-hidden="true"
      />

      {/* Palco 3D com perspective 1200px */}
      <motion.div
        onMouseMove={enableMouse3D ? handleMouseMove : undefined}
        onMouseLeave={enableMouse3D ? handleMouseLeave : undefined}
        animate={
          enableTouchFloat
            ? { y: [0, -5, 0], rotateX: [3, -2, 3] }
            : undefined
        }
        transition={
          enableTouchFloat
            ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
            : undefined
        }
        className="relative"
        style={{ perspective: '1200px' }}
      >
        {/* ============================================================
            CAMADA 1 (court-base): Base #123B2A, spotlight, SVG e card inferior
            ============================================================ */}
        <motion.div
          data-layer="court-base"
          style={
            enableMouse3D
              ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
              : undefined
          }
          className="relative rounded-[28px] bg-brand-green p-5 shadow-[0_24px_56px_-20px_rgba(18,59,42,0.42)] ring-1 ring-brand-green/10 will-change-transform sm:rounded-[32px] sm:p-6"
        >
          {/* Faixas sutis do gramado + Spotlight radial interativo */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] sm:rounded-[32px]"
            aria-hidden="true"
          >
            <div
              className="h-full w-full opacity-[0.055]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #F5F1E8 0px, #F5F1E8 36px, transparent 36px, transparent 72px)',
              }}
            />
            {enableMouse3D && (
              <motion.div
                className="absolute inset-0"
                style={{
                  background: spotlightBackground,
                  opacity: smoothSpotOpacity,
                }}
              />
            )}
          </div>

          {/* Área SVG da quadra com desenho automático pathLength 0 -> 1 */}
          <div
            className="relative aspect-[520/330] w-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg
              viewBox="0 0 520 330"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full"
              aria-label="Representação interativa de uma quadra esportiva DeuLiga"
              role="img"
            >
              <g stroke="#F5F1E8" strokeLinecap="round" strokeLinejoin="round">
                {/* Contorno externo trapezoidal */}
                <motion.path
                  d="M72 28H448C456 28 463 33.5 464.8 41L498 282C499.5 292.5 491.5 302 481 302H39C28.5 302 20.5 292.5 22 282L55.2 41C57 33.5 64 28 72 28Z"
                  strokeWidth="3.2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.92 }}
                  transition={lineTransition(0.08)}
                />

                {/* Linha de meio de campo */}
                <motion.path
                  d="M260 28L260 302"
                  strokeWidth="2.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={lineTransition(0.2)}
                />

                {/* Círculo central em perspectiva (como path para pathLength fiel) */}
                <motion.path
                  d="M206 160A54 42 0 1 0 314 160A54 42 0 1 0 206 160Z"
                  strokeWidth="2.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={lineTransition(0.26)}
                />
                <motion.circle
                  cx="260"
                  cy="160"
                  r="4.5"
                  fill="#F5F1E8"
                  stroke="none"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ ...SPRING_SNAPPY, delay: 0.55 }}
                />

                {/* Grande área esquerda */}
                <motion.path
                  d="M42.5 96H114C119 96 123 100 122.5 105L115.5 223C115 228 111 232 106 232H28.5"
                  strokeWidth="2.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.88 }}
                  transition={lineTransition(0.32)}
                />
                {/* Pequena área esquerda */}
                <motion.path
                  d="M37 128H70C73.5 128 76.5 131 76 134.5L72.5 194.5C72 198 69 201 65.5 201H32"
                  strokeWidth="2.3"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.72 }}
                  transition={lineTransition(0.4)}
                />
                {/* Meia-lua esquerda */}
                <motion.path
                  d="M119.5 133C139 144 139 180 117.5 191"
                  strokeWidth="2.4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.82 }}
                  transition={lineTransition(0.44)}
                />
                <motion.circle
                  cx="92"
                  cy="162"
                  r="2.8"
                  fill="#F5F1E8"
                  stroke="none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.85 }}
                  transition={{ duration: 0.3, delay: 0.65 }}
                />

                {/* Grande área direita */}
                <motion.path
                  d="M477.5 96H406C401 96 397 100 397.5 105L404.5 223C405 228 409 232 414 232H491.5"
                  strokeWidth="2.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.88 }}
                  transition={lineTransition(0.32)}
                />
                {/* Pequena área direita */}
                <motion.path
                  d="M483 128H450C446.5 128 443.5 131 444 134.5L447.5 194.5C448 198 451 201 454.5 201H488"
                  strokeWidth="2.3"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.72 }}
                  transition={lineTransition(0.4)}
                />
                {/* Meia-lua direita */}
                <motion.path
                  d="M400.5 133C381 144 381 180 402.5 191"
                  strokeWidth="2.4"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.82 }}
                  transition={lineTransition(0.44)}
                />
                <motion.circle
                  cx="428"
                  cy="162"
                  r="2.8"
                  fill="#F5F1E8"
                  stroke="none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.85 }}
                  transition={{ duration: 0.3, delay: 0.65 }}
                />

                {/* Escanteios sutis */}
                <motion.path
                  d="M56 44C63 44 69 37 69 28"
                  strokeWidth="2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={lineTransition(0.48)}
                />
                <motion.path
                  d="M464 44C457 44 451 37 451 28"
                  strokeWidth="2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={lineTransition(0.48)}
                />
                <motion.path
                  d="M24 285C33 285 40 292 40 302"
                  strokeWidth="2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={lineTransition(0.48)}
                />
                <motion.path
                  d="M496 285C487 285 480 292 480 302"
                  strokeWidth="2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={lineTransition(0.48)}
                />
              </g>
            </svg>

            {/* ============================================================
                CAMADA 2 (court-pins): Pins com parallax sutil e pulso central
                ============================================================ */}
            <motion.div
              data-layer="court-pins"
              style={enableMouse3D ? { x: pinsX, y: pinsY, z: 24 } : undefined}
              className="pointer-events-none absolute inset-0 will-change-transform"
              aria-hidden="true"
            >
              {/* Anel de foco e pulso contínuo no centro do campo */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: '50%', top: '48.5%' }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, delay: 0.62, ease: EASE_OUT_EXPO }}
                  className="relative flex items-center justify-center"
                >
                  <div className="h-7 w-16 rounded-full border border-dashed border-brand-orange/50 bg-brand-orange/20" />
                  {!shouldReduceMotion && (
                    <motion.div
                      animate={{ scale: [0.9, 1.7], opacity: [0.65, 0] }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: 'easeOut',
                        delay: 0.85,
                      }}
                      className="absolute inset-0 rounded-full border-2 border-brand-orange/75"
                    />
                  )}
                </motion.div>
              </div>

              {/* Pin laranja principal centralizado (queda com mola) */}
              <div
                className="absolute h-[26%] -translate-x-1/2 -translate-y-full"
                style={{ left: '50%', top: '49%' }}
              >
                <motion.div
                  initial={{ opacity: 0, y: -28, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ ...SPRING_SNAPPY, delay: 0.58 }}
                  className="h-full"
                >
                  <svg
                    viewBox="0 0 76 92"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-full w-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]"
                  >
                    <path
                      d="M38 4C19.2 4 4 19.2 4 38C4 60.5 32.2 81.5 36.1 84.3C37.2 85.1 38.8 85.1 39.9 84.3C43.8 81.5 72 60.5 72 38C72 19.2 56.8 4 38 4Z"
                      fill="#F47A20"
                    />
                    <circle cx="38" cy="37" r="13.5" fill="#F5F1E8" />
                    <circle cx="38" cy="37" r="5" fill="#123B2A" fillOpacity="0.16" />
                  </svg>
                </motion.div>
              </div>

              {/* Pin secundário superior esquerdo */}
              <div
                className="absolute h-[12%] -translate-x-1/2 -translate-y-full"
                style={{ left: '22%', top: '28%' }}
              >
                <motion.div
                  initial={{ opacity: 0, y: -18, scale: 0.8 }}
                  animate={{ opacity: 0.95, y: 0, scale: 1 }}
                  transition={{ ...SPRING_SNAPPY, delay: 0.7 }}
                  className="h-full"
                >
                  <svg
                    viewBox="0 0 40 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-full w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]"
                  >
                    <path
                      d="M20 2C10.1 2 2 10.1 2 20C2 31.8 16.9 42.9 19 44.4C19.6 44.8 20.4 44.8 21 44.4C23.1 42.9 38 31.8 38 20C38 10.1 29.9 2 20 2Z"
                      fill="#F47A20"
                    />
                    <circle cx="20" cy="19.5" r="7" fill="#F5F1E8" />
                  </svg>
                </motion.div>
              </div>

              {/* Pin secundário inferior direito */}
              <div
                className="absolute h-[12%] -translate-x-1/2 -translate-y-full"
                style={{ left: '79%', top: '72%' }}
              >
                <motion.div
                  initial={{ opacity: 0, y: -18, scale: 0.8 }}
                  animate={{ opacity: 0.95, y: 0, scale: 1 }}
                  transition={{ ...SPRING_SNAPPY, delay: 0.78 }}
                  className="h-full"
                >
                  <svg
                    viewBox="0 0 40 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-full w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]"
                  >
                    <path
                      d="M20 2C10.1 2 2 10.1 2 20C2 31.8 16.9 42.9 19 44.4C19.6 44.8 20.4 44.8 21 44.4C23.1 42.9 38 31.8 38 20C38 10.1 29.9 2 20 2Z"
                      fill="#F47A20"
                    />
                    <circle cx="20" cy="19.5" r="7" fill="#F5F1E8" />
                  </svg>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Card inferior com entrada em stagger e troca suave por modalidade */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.95 }}
            className="relative mt-5 overflow-hidden rounded-2xl bg-brand-cream p-4 text-brand-ink"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedSport}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-brand-green sm:text-[0.95rem]">
                      {preview.arena}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-brand-orange">
                      <Star className="h-3.5 w-3.5 fill-brand-orange text-brand-orange" />
                      {preview.rating}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-brand-ink/70">
                    {preview.details}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-green/80">
                    <Users className="h-3.5 w-3.5 text-brand-orange" />
                    {preview.players}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(244,122,32,0.5)]">
                  {preview.freeSlot}
                </span>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* ============================================================
            CAMADA 3 (floating-cards): 2 micro-cards nos cantos superiores
            com parallax amplificado (-14..14, -10..10) e entrada em stagger
            ============================================================ */}
        <motion.div
          data-layer="floating-cards"
          style={enableMouse3D ? { x: cardsX, y: cardsY } : undefined}
          className="pointer-events-none absolute inset-0 hidden will-change-transform sm:block"
        >
          {/* Canto superior esquerdo — AGENDA AO VIVO */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.75 }}
            className="pointer-events-auto absolute -left-5 -top-5 flex items-center gap-3 rounded-2xl border border-brand-green/10 bg-white px-4 py-2.5 shadow-[0_16px_34px_-14px_rgba(18,59,42,0.28)]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-orange/12 text-brand-orange">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-brand-sage">
                Agenda ao vivo
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={preview.liveSlots}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="font-display text-sm font-bold text-brand-green whitespace-nowrap"
                >
                  {preview.liveSlots}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Canto superior direito — CONFIRMAÇÃO */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.85 }}
            className="pointer-events-auto absolute -right-5 -top-5 flex items-center gap-2.5 rounded-2xl border border-brand-green/10 bg-white px-3.5 py-2.5 shadow-[0_16px_34px_-14px_rgba(18,59,42,0.28)]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green text-brand-cream">
              <CalendarCheck2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-brand-sage">
                Confirmação
              </p>
              <p className="font-display text-sm font-bold text-brand-green whitespace-nowrap">
                Reserva garantida
              </p>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

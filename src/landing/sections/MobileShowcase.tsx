import { useRef, useState } from 'react';
import { MapPin, Menu, Star } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { BrandPattern } from '../../components/ui/BrandPattern';
import { DeuLigaLogo } from '../../components/ui/DeuLigaLogo';
import { Button } from '../../components/ui/Button';
import {
  EASE_OUT_EXPO,
  SPRING_INTERACTIVE,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  createStagger,
  fadeUp,
  scaleIn,
} from '../../lib/motion';

const METRICS = [
  {
    value: '0',
    label: 'ligações',
    detail: 'Consulte horários livres direto na tela',
  },
  {
    value: '100%',
    label: 'online',
    detail: 'Do mapa à confirmação pelo celular',
  },
  {
    value: 'Todas',
    label: 'as modalidades',
    detail: 'Society, futsal, beach tennis, vôlei e mais',
  },
];

interface MapPinArena {
  id: string;
  top: string;
  left: string;
  name: string;
  subtitle: string;
  rating: string;
  slot: string;
}

const MAP_ARENAS: MapPinArena[] = [
  {
    id: 'parque',
    top: '32%',
    left: '24%',
    name: 'Quadra do Parque',
    subtitle: 'Futsal · Coberta · 1,4 km',
    rating: '4,9',
    slot: '19h30 livre',
  },
  {
    id: 'central',
    top: '29%',
    left: '68%',
    name: 'Arena Central',
    subtitle: 'Society 7x7 · Grama Pro · 650 m',
    rating: '5,0',
    slot: '21h livre',
  },
  {
    id: 'belavista',
    top: '50%',
    left: '52%',
    name: 'Arena Bela Vista',
    subtitle: 'Society · Coberta · 900 m',
    rating: '5,0',
    slot: '20h livre',
  },
  {
    id: 'beachsul',
    top: '64%',
    left: '78%',
    name: 'Beach Club Sul',
    subtitle: 'Beach Tennis · Areia fina · 1,8 km',
    rating: '4,9',
    slot: '18h30 livre',
  },
];

const copyStagger = createStagger(0.08, 0);
const metricsStagger = createStagger(0.12, 0.1);

export function MobileShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [selectedPinId, setSelectedPinId] = useState<string>('belavista');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const rawPhoneY = useTransform(scrollYProgress, [0, 1], [32, -24]);
  const smoothPhoneY = useSpring(rawPhoneY, SPRING_INTERACTIVE);

  const activeArena =
    MAP_ARENAS.find((item) => item.id === selectedPinId) ?? MAP_ARENAS[2];

  return (
    <section
      ref={sectionRef}
      id="showcase"
      className="relative scroll-mt-20 overflow-hidden bg-brand-green text-brand-cream"
    >
      {/* Curva de transição (Swoosh) superior sutil */}
      <div
        className="pointer-events-none relative w-full overflow-hidden leading-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14 lg:h-[68px]"
        >
          <path d="M0 0H1440V18C1080 72 460 72 0 18V0Z" fill="#EFE9DC" />
          <path
            d="M0 24C460 74 1080 74 1440 24"
            stroke="#F47A20"
            strokeWidth="5"
          />
        </svg>
      </div>

      {/* Padrão gráfico watermark sobre fundo verde escuro */}
      <BrandPattern
        tone="dark"
        variant="split"
        className="absolute inset-0 h-full w-full"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Esquerda: Texto e 3 métricas */}
          <div className="lg:col-span-7">
            <motion.div
              variants={copyStagger}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
            >
              <motion.p
                variants={fadeUp}
                className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-orange"
              >
                Experiência no celular
              </motion.p>
              <motion.h2
                variants={fadeUp}
                className="h2-section mt-3 text-brand-cream"
              >
                Sua próxima quadra está a poucos toques no mapa
              </motion.h2>
              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-xl text-base leading-relaxed text-brand-cream/80 sm:text-lg"
              >
                Inspirado no jeito simples como a galera já resolve tudo pelo
                celular: abra o mapa, toque nos pins das arenas próximas,
                confira as avaliações e feche o horário sem atrito.
              </motion.p>
            </motion.div>

            {/* 3 métricas de impacto em stagger com scaleIn */}
            <motion.div
              variants={metricsStagger}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5"
            >
              {METRICS.map((metric) => (
                <motion.div
                  key={metric.label}
                  variants={scaleIn}
                  className="rounded-2xl border border-brand-cream/12 bg-brand-cream/[0.06] p-5"
                >
                  <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-brand-orange">
                    {metric.value}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-brand-cream">
                    {metric.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-brand-cream/70">
                    {metric.detail}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button variant="primary" size="lg" href="#lista-espera">
                Quero testar na estreia
              </Button>
              <Button variant="ghost-light" size="lg" href="#como-funciona">
                Rever os 3 passos
              </Button>
            </motion.div>
          </div>

          {/* Direita: Mockup do smartphone com parallax ligado ao scroll */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <motion.div
              style={{ y: shouldReduceMotion ? 0 : smoothPhoneY }}
              className="relative w-full max-w-[310px] rounded-[42px] border-[8px] border-[#0C261B] bg-brand-cream p-2 shadow-[0_28px_60px_-18px_rgba(6,22,15,0.68)] ring-1 ring-brand-cream/15 will-change-transform"
            >
              {/* Notch superior discreto */}
              <div
                className="mx-auto mb-2 mt-1 h-5 w-24 rounded-full bg-[#0C261B]"
                aria-hidden="true"
              />

              {/* Tela do app */}
              <div className="overflow-hidden rounded-[28px] border border-brand-green/10 bg-[#FBF9F4]">
                {/* Header interno do app */}
                <div className="flex items-center justify-between border-b border-brand-green/8 bg-white px-4 py-3">
                  <DeuLigaLogo
                    variant="default"
                    size="sm"
                    className="origin-left scale-[0.82]"
                  />
                  <Menu className="h-4.5 w-4.5 text-brand-green" />
                </div>

                {/* Área do mapa com 4 pins laranjas interativos */}
                <div className="relative h-[250px] overflow-hidden bg-[#EDE8DC]">
                  <svg
                    viewBox="0 0 300 250"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    {/* Áreas verdes de parques no mapa */}
                    <rect x="18" y="20" width="76" height="54" rx="12" fill="#DCE4D9" />
                    <rect x="195" y="138" width="90" height="72" rx="16" fill="#DCE4D9" />
                    <rect x="180" y="12" width="68" height="44" rx="10" fill="#E3E6DC" />

                    {/* Quarteirões */}
                    <rect x="110" y="88" width="66" height="48" rx="8" fill="#F5F1E8" />
                    <rect x="26" y="128" width="66" height="60" rx="8" fill="#F5F1E8" />
                    <rect x="108" y="156" width="68" height="56" rx="8" fill="#F5F1E8" />

                    {/* Ruas e avenidas */}
                    <path
                      d="M-10 92C60 72 130 98 205 68C250 50 280 54 315 44"
                      stroke="#FFFFFF"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-10 198C70 185 155 155 315 170"
                      stroke="#FFFFFF"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M96 -10L106 260"
                      stroke="#FFFFFF"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M188 -10L182 260"
                      stroke="#FFFFFF"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-10 124L315 128"
                      stroke="#F9F7F2"
                      strokeWidth="5"
                    />
                  </svg>

                  {/* Dica discreta de toque */}
                  <span className="pointer-events-none absolute bottom-2.5 left-3 rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-medium text-brand-green/80 shadow-sm backdrop-blur-xs">
                    Toque nos pins
                  </span>

                  {/* Pins clicáveis #F47A20 */}
                  {MAP_ARENAS.map((pin) => {
                    const isActive = pin.id === activeArena.id;
                    return (
                      <div
                        key={pin.id}
                        style={{ top: pin.top, left: pin.left }}
                        className={[
                          'absolute -translate-x-1/2 -translate-y-full',
                          isActive ? 'z-20' : 'z-10',
                        ].join(' ')}
                      >
                        <motion.button
                          type="button"
                          onClick={() => setSelectedPinId(pin.id)}
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          transition={SPRING_SNAPPY}
                          aria-label={`Ver detalhes de ${pin.name}`}
                          aria-pressed={isActive}
                          className="relative flex cursor-pointer flex-col items-center focus-visible:outline-none"
                        >
                          <AnimatePresence>
                            {isActive && (
                              <motion.span
                                initial={{ opacity: 0, y: 5, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 4, scale: 0.9 }}
                                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                                className="mb-1 rounded-full bg-brand-green px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap text-brand-cream shadow-sm"
                              >
                                Livre hoje
                              </motion.span>
                            )}
                          </AnimatePresence>

                          <span className="relative flex items-center justify-center">
                            {isActive && !shouldReduceMotion && (
                              <motion.span
                                animate={{ scale: [1, 1.65], opacity: [0.55, 0] }}
                                transition={{
                                  duration: 2,
                                  repeat: Infinity,
                                  ease: 'easeOut',
                                }}
                                className="pointer-events-none absolute inset-0 rounded-full bg-brand-orange"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={[
                                'relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-orange text-white transition-transform duration-200 ease-out',
                                isActive
                                  ? 'scale-110 shadow-lg ring-4 ring-brand-orange/25'
                                  : 'scale-90 shadow-md hover:scale-100 hover:ring-2 hover:ring-brand-orange/30',
                              ].join(' ')}
                            >
                              <MapPin className="h-4.5 w-4.5 fill-white text-brand-orange" />
                            </span>
                          </span>
                        </motion.button>
                      </div>
                    );
                  })}
                </div>

                {/* Card de quadra dinâmico via AnimatePresence */}
                <div className="bg-white p-3.5">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeArena.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                      className="flex gap-3"
                    >
                      {/* Thumbnail estilizada de quadra */}
                      <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-green">
                        <svg
                          viewBox="0 0 96 80"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-full w-full"
                          aria-hidden="true"
                        >
                          <rect
                            x="10"
                            y="12"
                            width="76"
                            height="56"
                            rx="4"
                            stroke="#F5F1E8"
                            strokeWidth="2"
                            strokeOpacity="0.85"
                          />
                          <line
                            x1="48"
                            y1="12"
                            x2="48"
                            y2="68"
                            stroke="#F5F1E8"
                            strokeWidth="1.8"
                            strokeOpacity="0.8"
                          />
                          <circle
                            cx="48"
                            cy="40"
                            r="9"
                            stroke="#F5F1E8"
                            strokeWidth="1.8"
                            strokeOpacity="0.8"
                          />
                          <rect
                            x="10"
                            y="25"
                            width="14"
                            height="30"
                            stroke="#F5F1E8"
                            strokeWidth="1.6"
                            strokeOpacity="0.7"
                          />
                          <rect
                            x="72"
                            y="25"
                            width="14"
                            height="30"
                            stroke="#F5F1E8"
                            strokeWidth="1.6"
                            strokeOpacity="0.7"
                          />
                        </svg>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-bold text-brand-green">
                          {activeArena.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-brand-ink/65">
                          {activeArena.subtitle}
                        </p>
                        {/* 5 estrelas laranja */}
                        <div
                          className="mt-1.5 flex items-center gap-0.5"
                          aria-label={`Avaliação ${activeArena.rating} de 5 estrelas`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3.5 w-3.5 fill-brand-orange text-brand-orange"
                            />
                          ))}
                          <span className="ml-1 text-[11px] font-semibold text-brand-ink/75">
                            {activeArena.rating}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-display text-xs font-bold text-brand-green">
                            {activeArena.slot}
                          </span>
                          <span className="rounded-lg bg-brand-orange px-2.5 py-1 text-[10px] font-semibold text-white">
                            Reservar
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

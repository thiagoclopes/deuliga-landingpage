import { useId } from 'react';
import { CalendarClock, CheckCircle2, Map } from 'lucide-react';
import { motion } from 'motion/react';
import {
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  createStagger,
  fadeUp,
} from '../../lib/motion';

const STEPS = [
  {
    number: '01',
    title: 'Explore no mapa',
    description:
      'Veja quadras disponíveis perto de você com fotos, avaliações e estrutura.',
    icon: Map,
  },
  {
    number: '02',
    title: 'Escolha o horário livre',
    description:
      'Consulte a agenda em tempo real e garanta o seu racha sem trocas infinitas de mensagem.',
    icon: CalendarClock,
  },
  {
    number: '03',
    title: 'Confirme e jogue',
    description:
      'Receba a confirmação na hora e compartilhe o local com a galera.',
    icon: CheckCircle2,
  },
];

const stepsStagger = createStagger(0.12, 0.08);
const headerStagger = createStagger(0.08, 0);

const dashLineVariants = {
  hidden: { pathLength: 0 },
  visible: {
    pathLength: 1,
    transition: {
      duration: 0.9,
      ease: EASE_OUT_EXPO,
      delay: 0.18,
    },
  },
};

export function HowItWorks() {
  const uid = useId();
  const dashMaskId = `steps-dash-mask-${uid}`;

  return (
    <section
      id="como-funciona"
      className="relative scroll-mt-20 border-t border-brand-green/10 bg-brand-cream py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Cabeçalho da seção */}
        <motion.div
          variants={headerStagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="max-w-2xl"
        >
          <motion.p
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-orange"
          >
            Como funciona
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="h2-section mt-3 text-brand-green"
          >
            Do mapa ao apito inicial em 3 passos
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-base leading-relaxed text-brand-ink/80 sm:text-lg"
          >
            Chega de ligar para cinco arenas diferentes ou perder o horário da
            semana esperando alguém visualizar a mensagem.
          </motion.p>
        </motion.div>

        {/* Grid dos 3 passos */}
        <motion.div
          variants={stepsStagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative mt-14 grid gap-6 md:grid-cols-3 lg:gap-8"
        >
          {/* Linha tracejada SVG animada da esquerda para a direita no desktop */}
          <div
            className="pointer-events-none absolute left-[16%] right-[16%] top-14 hidden md:block"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 800 6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="h-1.5 w-full overflow-visible"
            >
              <defs>
                <mask
                  id={dashMaskId}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width="800"
                  height="6"
                >
                  <motion.path
                    d="M0 3H800"
                    stroke="white"
                    strokeWidth="6"
                    strokeLinecap="round"
                    variants={dashLineVariants}
                  />
                </mask>
              </defs>
              <line
                x1="0"
                y1="3"
                x2="800"
                y2="3"
                stroke="#9BAE9D"
                strokeOpacity="0.85"
                strokeWidth="2.5"
                strokeDasharray="7 7"
                strokeLinecap="round"
                mask={`url(#${dashMaskId})`}
              />
            </svg>
          </div>

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.number} variants={fadeUp}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={SPRING_SNAPPY}
                  className="group relative flex h-full flex-col rounded-[24px] border border-brand-green/10 bg-white p-7 shadow-[0_12px_32px_-16px_rgba(18,59,42,0.12)] transition-[border-color,box-shadow] duration-200 hover:border-brand-green/20 hover:shadow-[0_18px_38px_-16px_rgba(18,59,42,0.18)] will-change-transform sm:p-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream-soft text-brand-green ring-1 ring-brand-green/10 transition-transform duration-200 ease-out group-hover:scale-105">
                      <Icon
                        className="h-6 w-6 text-brand-orange transition-transform duration-200 ease-out group-hover:scale-110"
                        strokeWidth={2.2}
                      />
                    </div>
                    <span className="font-display text-3xl font-extrabold tracking-[-0.03em] text-brand-sage/60 transition-colors duration-200 group-hover:text-brand-sage">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-bold text-brand-green">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-brand-ink/80">
                    {step.description}
                  </p>
                </motion.article>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

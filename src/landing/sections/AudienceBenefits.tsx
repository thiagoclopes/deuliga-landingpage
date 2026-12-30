import { useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  MessageSquareOff,
  SlidersHorizontal,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { Button } from '../../components/ui/Button';
import {
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  createStagger,
  fadeUp,
} from '../../lib/motion';

type Audience = 'players' | 'owners';

interface BenefitItem {
  title: string;
  description: string;
  icon: typeof Clock;
  tag?: string;
  featured?: boolean;
}

const PLAYER_BENEFITS: BenefitItem[] = [
  {
    title: 'Agenda em tempo real 24h',
    description:
      'Veja exatamente quais quadras e horários estão livres agora — de madrugada, no almoço ou cinco minutos antes do racha.',
    icon: Clock,
    tag: 'Sem espera',
    featured: true,
  },
  {
    title: 'Filtros por esporte, piso, iluminação e estacionamento',
    description:
      'Encontre society coberto, futsal emborrachado ou areia de beach tennis com a estrutura que a sua turma precisa.',
    icon: SlidersHorizontal,
  },
  {
    title: 'Favoritar arenas e repetir reservas semanais',
    description:
      'Salve as quadras preferidas da galera e garanta o mesmo dia e horário toda semana com poucos toques.',
    icon: Heart,
  },
  {
    title: 'Lembretes automáticos para ninguém furar o jogo',
    description:
      'Todo mundo recebe o horário e o endereço com antecedência para o jogo começar com o time completo.',
    icon: BellRing,
  },
];

const OWNER_BENEFITS: BenefitItem[] = [
  {
    title: 'Menos horários ociosos com visibilidade no mapa',
    description:
      'Sua arena aparece para jogadores da região exatamente nos momentos em que a quadra está livre, transformando horários vazios em receita.',
    icon: MapPin,
    tag: 'Sem espera',
    featured: true,
  },
  {
    title: 'Fim do caos de agendamentos perdidos no WhatsApp',
    description:
      'Acabe com mensagens duplicadas, dois times no mesmo horário e o desgaste de responder o mesmo preço o dia inteiro.',
    icon: MessageSquareOff,
  },
  {
    title: 'Gestão simples de mensalistas e avulsos',
    description:
      'Organize reservas recorrentes e encaixes de última hora em uma única grade clara, fácil de consultar pelo celular.',
    icon: CalendarDays,
  },
  {
    title: 'Perfil profissional com fotos e avaliações verificadas',
    description:
      'Destaque a qualidade do gramado, iluminação, vestiário e bar para atrair novos grupos e fidelizar quem já joga aí.',
    icon: Star,
  },
];

const headerStagger = createStagger(0.08, 0);

function FeaturedBenefitCard({
  item,
  isOwners,
}: {
  item: BenefitItem;
  isOwners: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = item.icon;

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);
  const smoothX = useSpring(glowX, { stiffness: 180, damping: 26 });
  const smoothY = useSpring(glowY, { stiffness: 180, damping: 26 });
  const smoothOpacity = useSpring(glowOpacity, { stiffness: 160, damping: 24 });
  const glowBackground = useMotionTemplate`radial-gradient(340px circle at ${smoothX}% ${smoothY}%, rgba(244, 122, 32, 0.16), transparent 75%)`;

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (shouldReduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    glowX.set(((event.clientX - rect.left) / rect.width) * 100);
    glowY.set(((event.clientY - rect.top) / rect.height) * 100);
    glowOpacity.set(1);
  }

  function handleMouseLeave() {
    glowOpacity.set(0);
  }

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-brand-green p-7 text-brand-cream shadow-[0_18px_42px_-20px_rgba(18,59,42,0.5)] md:col-span-2 lg:col-span-7 sm:p-8"
    >
      {/* Brilho radial sutil seguindo o mouse */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: glowBackground,
            opacity: smoothOpacity,
          }}
        />
      )}

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-white shadow-sm">
            <Icon className="h-5.5 w-5.5" strokeWidth={2.2} />
          </div>

          {item.tag && (
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-cream/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-brand-cream">
              {/* Ponto pulsante */}
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <motion.span
                  animate={{ scale: [1, 2.3], opacity: [0.8, 0] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute inset-0 rounded-full bg-brand-orange"
                />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-orange" />
              </span>
              {item.tag}
            </span>
          )}
        </div>

        <h3 className="mt-6 font-display text-2xl font-bold leading-snug text-brand-cream sm:text-[1.65rem]">
          {item.title}
        </h3>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-brand-cream/85">
          {item.description}
        </p>
      </div>

      <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-brand-cream/15 pt-5">
        <div className="flex items-center gap-2 text-sm text-brand-cream/85">
          {isOwners ? (
            <>
              <TrendingUp className="h-4 w-4 text-brand-orange" />
              <span>Mais ocupação nos horários vagos da semana</span>
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 text-brand-orange" />
              <span>Reserva rápida sem ligar ou esperar resposta</span>
            </>
          )}
        </div>
        {isOwners ? (
          <Button variant="primary" size="sm" to="/painel">
            Cadastrar minha arena
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="primary" size="sm" href="#lista-espera">
            Entrar na lista
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </article>
  );
}

export function AudienceBenefits() {
  const [audience, setAudience] = useState<Audience>('players');

  const isOwners = audience === 'owners';
  const benefits = isOwners ? OWNER_BENEFITS : PLAYER_BENEFITS;

  return (
    <section
      id="beneficios"
      className="scroll-mt-20 border-t border-brand-green/10 bg-brand-cream-soft py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Topo com título e toggle animado */}
        <motion.div
          variants={headerStagger}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl lg:min-h-[184px]">
            <motion.p
              variants={fadeUp}
              className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-orange"
            >
              {isOwners ? 'Para donos de quadras' : 'Para jogadores'}
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="h2-section mt-3 text-brand-green"
            >
              {isOwners
                ? 'Mais quadras cheias, menos tempo preso no celular'
                : 'Tudo que a sua turma precisa para jogar mais'}
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-base leading-relaxed text-brand-ink/80 sm:text-lg"
            >
              {isOwners
                ? 'Uma vitrine organizada para a sua arena receber reservas sem confusão, controlar mensalistas e preencher horários vagos.'
                : 'A experiência inteira pensada para quem organiza o racha pelo celular e quer resolver tudo em segundos.'}
            </motion.p>
          </div>

          {/* Segmented Toggle com layoutId="audienceTab" */}
          <motion.div
            variants={fadeUp}
            role="tablist"
            aria-label="Alternar benefícios entre jogadores e donos de quadras"
            className="inline-flex w-full rounded-2xl border border-brand-green/12 bg-white p-1.5 shadow-sm sm:w-auto"
          >
            {(
              [
                { id: 'players', label: 'Para Jogadores' },
                { id: 'owners', label: 'Para Donos de Quadras' },
              ] as const
            ).map((tab) => {
              const isSelected = audience === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setAudience(tab.id)}
                  className={[
                    'relative flex-1 sm:flex-none rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:px-5 sm:py-3 sm:text-sm',
                    isSelected
                      ? 'text-brand-cream'
                      : 'text-brand-ink/70 hover:text-brand-green',
                  ].join(' ')}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="audienceTab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-brand-green shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Bento Grid com AnimatePresence mode="wait" */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO, delay: 0.1 }}
          className="mt-12"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={audience}
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="grid gap-5 md:grid-cols-2 lg:min-h-[620px] lg:grid-cols-12 lg:grid-rows-[minmax(368px,auto)_minmax(228px,auto)] lg:gap-6"
            >
              {benefits.map((item, idx) => {
                if (item.featured) {
                  return (
                    <FeaturedBenefitCard
                      key={item.title}
                      item={item}
                      isOwners={isOwners}
                    />
                  );
                }

                const Icon = item.icon;
                const colSpan = idx === 1 ? 'lg:col-span-5' : 'lg:col-span-6';

                return (
                  <motion.article
                    key={item.title}
                    whileHover={{ y: -3 }}
                    transition={SPRING_SNAPPY}
                    className={[
                      'group flex flex-col justify-between rounded-[24px] border border-brand-green/10 bg-white p-7 text-brand-ink shadow-[0_10px_28px_-16px_rgba(18,59,42,0.12)] transition-[border-color,box-shadow] duration-200 hover:border-brand-green/20 hover:shadow-[0_16px_34px_-16px_rgba(18,59,42,0.18)] will-change-transform sm:p-8',
                      colSpan,
                    ].join(' ')}
                  >
                    <div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream-soft text-brand-green transition-transform duration-200 ease-out group-hover:scale-105">
                        <Icon
                          className="h-5.5 w-5.5 text-brand-orange"
                          strokeWidth={2.2}
                        />
                      </div>

                      <h3 className="mt-6 font-display text-xl font-bold leading-snug text-brand-green">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-brand-ink/80">
                        {item.description}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Barra inferior constante nas duas visões para zero layout shift */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-green/12 bg-white px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green text-brand-cream">
              <Building2 className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-brand-ink/85 sm:text-base">
              {isOwners ? (
                <>
                  Quer colocar sua arena entre as primeiras parceiras da cidade?{' '}
                  <strong className="font-semibold text-brand-green">
                    Garanta prioridade no pré-lançamento.
                  </strong>
                </>
              ) : (
                <>
                  Tem uma arena, campo society ou quadra?{' '}
                  <strong className="font-semibold text-brand-green">
                    Conheça as vantagens para parceiros.
                  </strong>
                </>
              )}
            </p>
          </div>
          {isOwners ? (
            <a
              href="#lista-espera"
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-orange transition-colors hover:text-brand-orange-hover"
            >
              Garantir vaga de parceiro
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setAudience('owners')}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-orange transition-colors hover:text-brand-orange-hover cursor-pointer"
            >
              Ver visão para donos
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

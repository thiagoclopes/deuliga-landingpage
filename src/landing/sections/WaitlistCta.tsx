import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '../../components/ui/Button';
import {
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  fadeUp,
} from '../../lib/motion';

type UserRole = 'player' | 'owner';

const ROLES: { id: UserRole; label: string }[] = [
  { id: 'player', label: 'Sou jogador' },
  { id: 'owner', label: 'Tenho uma quadra' },
];

export function WaitlistCta() {
  const [role, setRole] = useState<UserRole>('player');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError('Preencha seu nome e WhatsApp ou e-mail para entrar na lista.');
      return;
    }
    setError('');
    setSubmitted(true);
  }

  return (
    <section
      id="lista-espera"
      className="scroll-mt-20 bg-brand-cream py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative overflow-hidden rounded-[32px] border border-brand-green/12 bg-white px-5 py-9 shadow-[0_22px_50px_-24px_rgba(18,59,42,0.22)] sm:px-10 sm:py-14 lg:px-14 lg:py-16"
        >
          {/* Curvas duplas da marca (#123B2A + #F47A20) no canto inferior direito */}
          <svg
            viewBox="0 0 640 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute -bottom-1 right-0 h-32 w-auto max-w-full sm:h-44 lg:h-52"
            aria-hidden="true"
          >
            <path d="M60 260C220 120 420 58 640 28V260H60Z" fill="#123B2A" />
            <path
              d="M170 260C300 156 468 106 640 84"
              stroke="#F47A20"
              strokeWidth="22"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Texto da esquerda */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-orange">
                Pré-lançamento DeuLiga
              </p>
              <h2 className="h2-section mt-3 text-brand-green">
                Pronto para colocar seu jogo em campo?
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-brand-ink/80 sm:text-lg">
                Deixe seu contato para avisarmos assim que a DeuLiga chegar na
                sua cidade — seja para reservar com a galera ou para cadastrar a
                sua arena primeiro.
              </p>
              <div className="mt-6 flex items-center gap-2 text-sm text-brand-ink/65">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-brand-green" />
                <span>Sem spam. Apenas o convite de estreia da plataforma.</span>
              </div>
            </div>

            {/* Formulário / Confirmação da direita */}
            <div className="lg:col-span-6">
              <div className="flex min-h-[364px] flex-col justify-center rounded-[24px] border border-brand-green/10 bg-brand-cream/95 p-4 backdrop-blur-sm sm:p-7">
                <AnimatePresence mode="wait" initial={false}>
                  {submitted ? (
                    <motion.div
                      key="waitlist-success"
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.98 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                      className="py-4 text-center"
                    >
                      {/* Ícone de check SVG animado com pathLength 0 -> 1 */}
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING_SNAPPY}
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green text-brand-cream shadow-md"
                      >
                        <svg
                          viewBox="0 0 28 28"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-8 w-8"
                          aria-hidden="true"
                        >
                          <motion.circle
                            cx="14"
                            cy="14"
                            r="11"
                            stroke="#F5F1E8"
                            strokeOpacity="0.22"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                          />
                          <motion.path
                            d="M8.5 14.5L12.2 18.2L19.8 10.2"
                            stroke="#F47A20"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{
                              pathLength: {
                                duration: 0.5,
                                ease: EASE_OUT_EXPO,
                                delay: 0.14,
                              },
                              opacity: { duration: 0.15, delay: 0.14 },
                            }}
                          />
                        </svg>
                      </motion.div>

                      <h3 className="mt-5 font-display text-2xl font-bold text-brand-green">
                        Nome na lista!
                      </h3>
                      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-brand-ink/80 sm:text-base">
                        Valeu, <strong className="text-brand-green">{name}</strong>.
                        Registramos seu interesse como{' '}
                        <strong className="text-brand-green">
                          {role === 'owner' ? 'dono de quadra' : 'jogador'}
                        </strong>{' '}
                        para a demonstração de pré-lançamento.
                      </p>

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => {
                          setSubmitted(false);
                          setName('');
                          setContact('');
                        }}
                        className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-green/15 bg-white px-4 py-2 text-sm font-semibold text-brand-green transition-colors hover:border-brand-green/30 hover:bg-brand-cream-soft"
                      >
                        <ArrowLeft className="h-4 w-4 text-brand-orange" />
                        Voltar e enviar outro contato
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="waitlist-form"
                      onSubmit={handleSubmit}
                      noValidate
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                      className="space-y-4"
                    >
                      {/* Seletor de perfil com layoutId="waitlistRole" */}
                      <fieldset>
                        <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                          Como você vai usar a DeuLiga?
                        </legend>
                        <div className="mt-2 grid grid-cols-2 gap-2 sm:gap-2.5">
                          {ROLES.map((option) => {
                            const isSelected = role === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setRole(option.id)}
                                className={[
                                  'relative cursor-pointer rounded-xl border px-2 py-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange sm:px-3.5 sm:text-sm',
                                  isSelected
                                    ? 'border-transparent text-brand-cream'
                                    : 'border-brand-green/15 bg-white text-brand-green hover:bg-brand-cream-soft',
                                ].join(' ')}
                              >
                                {isSelected && (
                                  <motion.span
                                    layoutId="waitlistRole"
                                    transition={SPRING_SNAPPY}
                                    className="absolute -inset-px rounded-xl bg-brand-green shadow-sm"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="relative z-10">
                                  {option.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <div>
                        <label
                          htmlFor="waitlist-name"
                          className="block text-sm font-medium text-brand-green"
                        >
                          Seu nome
                        </label>
                        <input
                          id="waitlist-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ex.: Lucas Almeida"
                          autoComplete="name"
                          className="mt-1.5 w-full rounded-xl border border-brand-green/15 bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-sage focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="waitlist-contact"
                          className="block text-sm font-medium text-brand-green"
                        >
                          WhatsApp ou E-mail
                        </label>
                        <input
                          id="waitlist-contact"
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="(00) 90000-0000 ou voce@email.com"
                          className="mt-1.5 w-full rounded-xl border border-brand-green/15 bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-sage focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/25"
                        />
                      </div>

                      {error && (
                        <p
                          className="text-sm font-medium text-brand-orange-hover"
                          role="alert"
                        >
                          {error}
                        </p>
                      )}

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full"
                      >
                        Entrar na lista
                        <ArrowRight className="h-4.5 w-4.5" />
                      </Button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

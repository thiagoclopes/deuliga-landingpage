import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandPattern } from '../../components/ui/BrandPattern';
import { Button } from '../../components/ui/Button';
import {
  InteractiveCourtHero,
  type SportModality,
} from '../hero/InteractiveCourtHero';
import { SPRING_SNAPPY, fadeUp, staggerContainer } from '../../lib/motion';

const MODALITIES: SportModality[] = [
  'Society',
  'Futsal',
  'Beach Tennis',
  'Vôlei',
  'Basquete',
];

export function Hero() {
  const [selectedSport, setSelectedSport] = useState<SportModality>('Society');

  return (
    <section className="relative overflow-hidden bg-brand-cream pb-12 pt-8 sm:pb-16 sm:pt-10 lg:pb-14 lg:pt-10">
      {/* Padrão gráfico oficial watermark */}
      <BrandPattern
        tone="light"
        variant="hero"
        className="absolute inset-0 h-full w-full"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Coluna Esquerda: Entrada coreografada em stagger (0.08s) */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="max-w-[580px]"
          >
            {/* 1. Badge superior */}
            <motion.div variants={fadeUp}>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/12 bg-white/85 px-3.5 py-1.5 shadow-sm">
                <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-green">
                  Esporte sem burocracia
                </span>
              </div>
            </motion.div>

            {/* 2. Headline equilibrada em até 3 linhas no desktop */}
            <motion.h1
              variants={fadeUp}
              className="h1-hero mt-5 text-brand-green"
            >
              Encontre a quadra.
              <br className="hidden lg:block" /> Feche o horário.
              <br className="hidden lg:block" />{' '}
              <span className="text-brand-orange">DeuLiga.</span>
            </motion.h1>

            {/* 3. Subheadline */}
            <motion.p
              variants={fadeUp}
              className="mt-4 max-w-lg text-base leading-relaxed text-brand-ink/80 sm:text-lg"
            >
              Reserve campos de society, futsal, beach tennis e poliesportivas em
              segundos — sem esperar resposta no WhatsApp.
            </motion.p>

            {/* 4. CTAs */}
            <motion.div
              variants={fadeUp}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5"
            >
              <Button variant="primary" size="lg" to="/explorar">
                Quero reservar
                <ArrowRight className="h-4.5 w-4.5" />
              </Button>
              <Button variant="secondary" size="lg" to="/painel">
                Cadastrar minha arena
              </Button>
            </motion.div>

            {/* 5. Chips interativos de modalidades com layoutId="activeSport" */}
            <motion.div variants={fadeUp} className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-sage">
                Modalidades disponíveis
              </p>
              <div
                role="tablist"
                aria-label="Visualizar quadra por modalidade"
                className="mt-2.5 flex flex-wrap gap-2"
              >
                {MODALITIES.map((sport) => {
                  const isActive = selectedSport === sport;
                  return (
                    <button
                      key={sport}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedSport(sport)}
                      className={[
                        'relative cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange',
                        isActive
                          ? 'border-transparent text-brand-cream'
                          : 'border-brand-green/12 bg-brand-cream-soft text-brand-green hover:border-brand-green/30',
                      ].join(' ')}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeSport"
                          transition={SPRING_SNAPPY}
                          className="absolute -inset-px rounded-full bg-brand-green shadow-sm"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{sport}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* Coluna Direita: Quadra 3D Interativa */}
          <div>
            <InteractiveCourtHero selectedSport={selectedSport} />
          </div>
        </div>
      </div>
    </section>
  );
}

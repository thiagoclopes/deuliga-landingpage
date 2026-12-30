import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { DeuLigaLogo } from '../../components/ui/DeuLigaLogo';
import { Button } from '../../components/ui/Button';

const NAV_LINKS = [
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Para jogadores', href: '#beneficios' },
  { label: 'Para arenas', href: '#showcase' },
  { label: 'Dúvidas', href: '#lista-espera' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest >= 20);
  });

  const showGlass = isScrolled || mobileMenuOpen;

  return (
    <header
      className={[
        'sticky top-0 z-50 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300',
        showGlass
          ? 'border-b border-[#123B2A]/10 bg-[#F5F1E8]/85 shadow-sm backdrop-blur-md'
          : 'border-b border-transparent bg-transparent',
      ].join(' ')}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        {/* Esquerda: Logo horizontal */}
        <a
          href="#"
          className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
          aria-label="Início DeuLiga"
        >
          <span className="sm:hidden">
            <DeuLigaLogo variant="default" size="sm" />
          </span>
          <span className="hidden sm:inline-flex">
            <DeuLigaLogo variant="default" size="md" />
          </span>
        </a>

        {/* Centro: Links âncora */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-7" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-brand-ink/80 transition-colors hover:text-brand-green"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Direita: CTAs desktop */}
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="secondary" size="sm" to="/painel">
            Sou dono de quadra
          </Button>
          <Button variant="primary" size="sm" to="/explorar">
            Reservar Agora
          </Button>
        </div>

        {/* Toggle menu mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-green/15 text-brand-green transition-colors hover:bg-brand-green/5 md:hidden cursor-pointer"
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Painel mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-brand-green/10 bg-brand-cream px-5 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegação mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-medium text-brand-ink transition-colors hover:bg-brand-green/5 hover:text-brand-green"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-brand-green/10 pt-4">
            <Button
              variant="secondary"
              size="md"
              to="/painel"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full"
            >
              Sou dono de quadra
            </Button>
            <Button
              variant="primary"
              size="md"
              to="/explorar"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full"
            >
              Reservar Agora
            </Button>
          </div>
        </div>
      )}

      {/* Barra finíssima de progresso de leitura (2px em #F47A20) */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#F47A20]"
      />
    </header>
  );
}

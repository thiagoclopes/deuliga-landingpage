import { Mail, MessageCircle } from 'lucide-react';
import { DeuLigaLogo } from '../../components/ui/DeuLigaLogo';

function InstagramIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Para jogadores', href: '#beneficios' },
  { label: 'Para arenas', href: '#showcase' },
  { label: 'Lista de espera', href: '#lista-espera' },
];

export function Footer() {
  return (
    <footer className="bg-brand-green text-brand-cream">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          {/* Logo e resumo */}
          <div className="md:col-span-5">
            <a
              href="#"
              className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              aria-label="Voltar ao topo DeuLiga"
            >
              <DeuLigaLogo variant="reversed" size="md" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-cream/75 sm:text-base">
              Encontre a quadra. Feche o horário. A forma mais simples de
              reservar e gerenciar espaços esportivos sem burocracia.
            </p>
          </div>

          {/* Links rápidos */}
          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-brand-sage">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-brand-cream/85 transition-colors hover:text-brand-orange"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Redes sociais */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-brand-sage">
              Contato
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#lista-espera"
                aria-label="Instagram DeuLiga"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-cream/15 text-brand-cream transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-white"
              >
                <InstagramIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href="#lista-espera"
                aria-label="WhatsApp DeuLiga"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-cream/15 text-brand-cream transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-white"
              >
                <MessageCircle className="h-4.5 w-4.5" />
              </a>
              <a
                href="#lista-espera"
                aria-label="E-mail DeuLiga"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-cream/15 text-brand-cream transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-white"
              >
                <Mail className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Linha final */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-brand-cream/12 pt-6 text-xs text-brand-cream/65 sm:flex-row sm:items-center sm:text-sm">
          <p>© DeuLiga — Todos os direitos reservados.</p>
          <p>Página de apresentação institucional e pré-lançamento.</p>
        </div>
      </div>
    </footer>
  );
}

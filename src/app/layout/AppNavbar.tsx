import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Popover from '@radix-ui/react-popover';
import { motion } from 'motion/react';
import {
  Building2,
  CalendarCheck2,
  ChevronDown,
  Compass,
  Home,
  Search,
  User,
} from 'lucide-react';
import { DeuLigaLogo } from '../../components/ui/DeuLigaLogo';
import type { SportType } from '../../data/types';
import { APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';

const SPORT_OPTIONS: ('Todas' | SportType)[] = [
  'Todas',
  'Society',
  'Futsal',
  'Beach Tennis',
  'Vôlei',
  'Basquete',
];

const PLAYER_LINKS = [
  { label: 'Explorar', to: '/explorar' },
  { label: 'Minhas reservas', to: '/minhas-reservas' },
];

const OWNER_LINKS = [
  { label: 'Visão geral', to: '/painel' },
  { label: 'Agenda', to: '/painel/agenda' },
  { label: 'Quadras', to: '/painel/quadras' },
];

export function AppNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isOwnerMode = pathname.startsWith('/painel');
  const activeLinks = isOwnerMode ? OWNER_LINKS : PLAYER_LINKS;

  const urlQuery = searchParams.get('q') ?? '';
  const urlSport = (searchParams.get('sport') as 'Todas' | SportType | null) ?? 'Todas';
  const urlToday = searchParams.get('today') === '1';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [sportPopoverOpen, setSportPopoverOpen] = useState(false);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  function isLinkActive(to: string): boolean {
    if (to === '/painel') return pathname === '/painel';
    if (to === '/explorar') {
      return pathname === '/explorar' || pathname.startsWith('/arena/');
    }
    return pathname === to;
  }

  function applySearchParams(next: {
    q?: string;
    sport?: 'Todas' | SportType;
    today?: boolean;
  }) {
    const params = new URLSearchParams(pathname === '/explorar' ? searchParams : '');
    const finalQ = next.q !== undefined ? next.q.trim() : searchInput.trim();
    const finalSport = next.sport !== undefined ? next.sport : urlSport;
    const finalToday = next.today !== undefined ? next.today : urlToday;

    if (finalQ) params.set('q', finalQ);
    else params.delete('q');

    if (finalSport && finalSport !== 'Todas') params.set('sport', finalSport);
    else params.delete('sport');

    if (finalToday) params.set('today', '1');
    else params.delete('today');

    const qs = params.toString();
    navigate(qs ? `/explorar?${qs}` : '/explorar');
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applySearchParams({ q: searchInput });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-green/10 bg-brand-cream/92 backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          {/* Esquerda: Logo DeuLiga */}
          <Link
            to="/"
            className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            aria-label="Voltar para a página inicial DeuLiga"
          >
            <DeuLigaLogo variant="default" size="sm" />
          </Link>

          {/* Centro: Barra de busca segmentada estilo Airbnb (modo Jogador) ou Links (modo Dono) */}
          {!isOwnerMode ? (
            <form
              onSubmit={handleSearchSubmit}
              className="hidden max-w-xl flex-1 items-center rounded-full border border-brand-green/14 bg-white py-1.5 pl-4 pr-1.5 shadow-[0_4px_16px_-8px_rgba(18,59,42,0.18)] transition-shadow hover:shadow-[0_6px_22px_-8px_rgba(18,59,42,0.24)] md:flex"
            >
              {/* Segmento 1: Arena ou bairro */}
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchInput(val);
                  if (pathname === '/explorar') {
                    applySearchParams({ q: val });
                  }
                }}
                placeholder="Buscar arena ou bairro"
                aria-label="Buscar arena ou bairro"
                className="min-w-0 flex-1 bg-transparent px-1 text-sm font-medium text-brand-ink placeholder:text-brand-sage focus:outline-none"
              />

              <span className="mx-2 h-5 w-px bg-brand-green/12" aria-hidden="true" />

              {/* Segmento 2: Modalidade (Radix Popover) */}
              <Popover.Root open={sportPopoverOpen} onOpenChange={setSportPopoverOpen}>
                <Popover.Trigger asChild>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-brand-green transition-colors hover:bg-brand-cream"
                  >
                    <span className="max-w-[96px] truncate">
                      {urlSport === 'Todas' ? 'Modalidade' : urlSport}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-brand-sage" />
                  </button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    align="center"
                    sideOffset={12}
                    className="z-50 w-52 rounded-2xl border border-brand-green/12 bg-white p-2 shadow-[0_18px_40px_-14px_rgba(18,59,42,0.28)] focus:outline-none"
                  >
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-sage">
                      Escolha o esporte
                    </p>
                    <div className="space-y-0.5">
                      {SPORT_OPTIONS.map((sport) => {
                        const selected = urlSport === sport;
                        return (
                          <button
                            key={sport}
                            type="button"
                            onClick={() => {
                              applySearchParams({ sport });
                              setSportPopoverOpen(false);
                            }}
                            className={[
                              'flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors',
                              selected
                                ? 'bg-brand-green text-brand-cream'
                                : 'text-brand-green hover:bg-brand-cream',
                            ].join(' ')}
                          >
                            <span>{sport}</span>
                            {selected && (
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>

              <span className="mx-2 h-5 w-px bg-brand-green/12" aria-hidden="true" />

              {/* Segmento 3: Hoje */}
              <button
                type="button"
                onClick={() => applySearchParams({ today: !urlToday })}
                aria-pressed={urlToday}
                className={[
                  'mr-1.5 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors',
                  urlToday
                    ? 'bg-brand-green/10 text-brand-green'
                    : 'text-brand-ink/70 hover:bg-brand-cream hover:text-brand-green',
                ].join(' ')}
              >
                Hoje
              </button>

              {/* Botão circular laranja com lupa */}
              <motion.button
                type="submit"
                whileTap={{ scale: 0.94 }}
                transition={APP_FAST}
                aria-label="Pesquisar quadras"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-orange text-white shadow-[0_6px_14px_-4px_rgba(244,122,32,0.55)] transition-colors hover:bg-brand-orange-hover"
              >
                <Search className="h-4 w-4" strokeWidth={2.5} />
              </motion.button>
            </form>
          ) : (
            <nav
              className="hidden items-center gap-1 md:flex"
              aria-label="Navegação do painel"
            >
              {OWNER_LINKS.map((link) => {
                const active = isLinkActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={[
                      'relative rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
                      active
                        ? 'text-brand-green'
                        : 'text-brand-ink/70 hover:bg-brand-green/5 hover:text-brand-green',
                    ].join(' ')}
                  >
                    {active && (
                      <motion.span
                        layoutId="appNavActive"
                        transition={APP_SPRING_SNAPPY}
                        className="absolute inset-0 rounded-xl bg-brand-cream-soft ring-1 ring-brand-green/10"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Direita: Links rápidos + Avatar DropdownMenu (Radix) */}
          <div className="flex shrink-0 items-center gap-2 lg:gap-3">
            {!isOwnerMode && (
              <nav
                className="hidden items-center gap-1 xl:flex"
                aria-label="Navegação do jogador"
              >
                {PLAYER_LINKS.map((link) => {
                  const active = isLinkActive(link.to);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={[
                        'relative rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
                        active
                          ? 'text-brand-green'
                          : 'text-brand-ink/75 hover:bg-brand-green/5 hover:text-brand-green',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="appNavActive"
                          transition={APP_SPRING_SNAPPY}
                          className="absolute inset-0 rounded-xl bg-brand-cream-soft ring-1 ring-brand-green/10"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{link.label}</span>
                    </Link>
                  );
                })}
              </nav>
            )}

            {/* Menu de Perfil com Avatar (Radix DropdownMenu) */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label="Abrir menu do perfil"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand-green/15 bg-white py-1 pl-1.5 pr-2.5 shadow-xs transition-[border-color,box-shadow] hover:border-brand-green/30 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-green font-display text-xs font-bold text-brand-cream">
                    LA
                  </span>
                  <span className="hidden text-xs font-semibold text-brand-green sm:inline">
                    Lucas
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-brand-sage" />
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={10}
                  className="z-50 w-56 rounded-2xl border border-brand-green/12 bg-white p-1.5 shadow-[0_20px_44px_-16px_rgba(18,59,42,0.3)] focus:outline-none"
                >
                  <div className="border-b border-brand-green/8 px-3 py-2.5">
                    <p className="font-display text-sm font-bold text-brand-green">
                      Lucas Almeida
                    </p>
                    <p className="text-xs text-brand-ink/65">
                      {isOwnerMode ? 'Administrador · Arena Parque Central' : 'Conta Jogador'}
                    </p>
                  </div>

                  <div className="py-1">
                    <DropdownMenu.Item
                      onSelect={() => navigate('/explorar')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-brand-green outline-none transition-colors hover:bg-brand-cream focus:bg-brand-cream"
                    >
                      <Compass className="h-4 w-4 text-brand-orange" />
                      Explorar quadras
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/minhas-reservas')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-brand-green outline-none transition-colors hover:bg-brand-cream focus:bg-brand-cream"
                    >
                      <CalendarCheck2 className="h-4 w-4 text-brand-orange" />
                      Minhas reservas
                    </DropdownMenu.Item>
                  </div>

                  <DropdownMenu.Separator className="my-1 h-px bg-brand-green/8" />

                  <div className="py-1">
                    <DropdownMenu.Item
                      onSelect={() => navigate('/painel')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-brand-green outline-none transition-colors hover:bg-brand-cream focus:bg-brand-cream"
                    >
                      <Building2 className="h-4 w-4 text-brand-green" />
                      Painel do Dono
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => navigate('/')}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-brand-ink/75 outline-none transition-colors hover:bg-brand-cream hover:text-brand-green focus:bg-brand-cream"
                    >
                      <Home className="h-4 w-4 text-brand-sage" />
                      Voltar à apresentação
                    </DropdownMenu.Item>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>

        {/* Busca mobile compacta + links rápidos no mobile */}
        <div className="border-t border-brand-green/8 py-2.5 md:hidden">
          {!isOwnerMode && (
            <form
              onSubmit={handleSearchSubmit}
              className="mb-2 flex items-center rounded-full border border-brand-green/14 bg-white py-1 pl-3.5 pr-1 shadow-xs"
            >
              <User className="hidden" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchInput(val);
                  if (pathname === '/explorar') {
                    applySearchParams({ q: val });
                  }
                }}
                placeholder="Buscar arena ou bairro..."
                aria-label="Buscar arena ou bairro"
                className="min-w-0 flex-1 bg-transparent text-xs font-medium text-brand-ink placeholder:text-brand-sage focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Pesquisar"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-orange text-white"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </form>
          )}

          <nav
            className="flex items-center gap-1.5"
            aria-label={isOwnerMode ? 'Navegação mobile do painel' : 'Navegação mobile do jogador'}
          >
            {activeLinks.map((link) => {
              const active = isLinkActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={[
                    'rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                    active
                      ? 'bg-brand-cream-soft text-brand-green ring-1 ring-brand-green/10'
                      : 'text-brand-ink/70 hover:text-brand-green',
                  ].join(' ')}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}

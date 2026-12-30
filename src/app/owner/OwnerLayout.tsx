import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Grid2x2,
  LayoutDashboard,
  Lock,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { DeuLigaLogo } from '../../components/ui/DeuLigaLogo';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { useDeuLiga } from '../../data/DeuLigaContext';
import { getIsoDateOffset } from '../../data/mockArenas';
import { APP_FAST, APP_PANEL, APP_SPRING_SNAPPY } from '../../lib/motion';
import { DemoDock } from '../layout/DemoDock';
import {
  OwnerQuickActionModal,
  type QuickActionTab,
} from './OwnerQuickActionModal';

const NAV_ITEMS = [
  { label: 'Visão Geral', to: '/painel', icon: LayoutDashboard },
  { label: 'Agenda', to: '/painel/agenda', icon: CalendarDays },
  { label: 'Minhas Quadras', to: '/painel/quadras', icon: Grid2x2 },
];

const PAGE_TITLES: Record<string, string> = {
  '/painel': 'Visão Geral',
  '/painel/agenda': 'Agenda Multi-Quadra',
  '/painel/quadras': 'Minhas Quadras',
};

function getFormattedTodayFull(): string {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(now);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function OwnerLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const {
    arenas,
    bookings,
    selectedOwnerArenaId,
    setSelectedOwnerArenaId,
  } = useDeuLiga();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<QuickActionTab>('manual');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const arena =
    arenas.find((a) => a.id === selectedOwnerArenaId) ?? arenas[0];

  const todayIso = getIsoDateOffset(0);
  const todayBookingsCount = bookings.filter(
    (b) =>
      b.arenaId === arena.id &&
      b.date === todayIso &&
      b.status === 'confirmed',
  ).length;

  const pageTitle = PAGE_TITLES[pathname] ?? 'Painel da Arena';

  function openQuickModal(tab: QuickActionTab) {
    setModalTab(tab);
    setModalOpen(true);
  }

  function showToast(text: string) {
    const id = Date.now();
    setToast({ id, text, tone: 'success' });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-brand-green p-4 text-brand-cream">
      <div>
        {/* Topo: Logo revertida */}
        <div className="flex items-center justify-between px-1.5 py-1">
          <Link
            to="/"
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
            aria-label="Voltar para a página inicial DeuLiga"
          >
            <DeuLigaLogo variant="reversed" size="sm" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Fechar menu lateral"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-brand-cream/75 hover:bg-brand-cream/10 lg:hidden"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Seletor de Arena (Radix DropdownMenu) */}
        <div className="mt-5">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label="Trocar arena administrada"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-brand-cream/14 bg-brand-cream/8 p-2.5 text-left transition-colors hover:bg-brand-cream/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-brand-cream/15">
                  {arena.images[0] ? (
                    <img
                      src={arena.images[0]}
                      alt={arena.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-brand-cream">
                      DL
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xs font-bold text-brand-cream">
                    {arena.name}
                  </p>
                  <p className="text-[11px] text-brand-cream/65">
                    {arena.courts.length}{' '}
                    {arena.courts.length === 1 ? 'quadra' : 'quadras'} · {arena.neighborhood}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 text-brand-sage" />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                sideOffset={8}
                align="start"
                className="z-50 w-60 rounded-2xl border border-brand-green/15 bg-white p-1.5 shadow-[0_20px_44px_-16px_rgba(18,59,42,0.38)] focus:outline-none"
              >
                <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-sage">
                  Suas arenas
                </p>
                {arenas.map((item) => {
                  const selected = item.id === arena.id;
                  return (
                    <DropdownMenu.Item
                      key={item.id}
                      onSelect={() => {
                        setSelectedOwnerArenaId(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={[
                        'flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 outline-none transition-colors',
                        selected
                          ? 'bg-brand-cream text-brand-green'
                          : 'text-brand-ink/80 hover:bg-brand-cream/70 focus:bg-brand-cream/70',
                      ].join(' ')}
                    >
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-brand-green">
                        {item.images[0] && (
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-brand-green">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-brand-ink/60">
                          {item.courts.length} quadras
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-brand-orange" />
                      )}
                    </DropdownMenu.Item>
                  );
                })}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>

        {/* Navegação principal */}
        <nav className="mt-6 space-y-1" aria-label="Menu do painel do dono">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/painel'
                ? pathname === '/painel'
                : pathname.startsWith(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileDrawerOpen(false)}
                className={[
                  'relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                  active
                    ? 'text-brand-green'
                    : 'text-brand-cream/80 hover:bg-brand-cream/8 hover:text-brand-cream',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId="ownerSidebarActive"
                    transition={APP_SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-brand-cream shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon
                    className={[
                      'h-4.5 w-4.5',
                      active ? 'text-brand-orange' : 'text-brand-sage',
                    ].join(' ')}
                  />
                  {item.label}
                </span>

                {item.to === '/painel/agenda' && (
                  <span
                    className={[
                      'relative z-10 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                      active
                        ? 'bg-brand-orange text-white'
                        : 'bg-brand-cream/14 text-brand-cream',
                    ].join(' ')}
                  >
                    {todayBookingsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Rodapé da Sidebar */}
      <div className="space-y-3 border-t border-brand-cream/12 pt-4">
        {/* Status online */}
        <div className="flex items-center gap-2 rounded-xl bg-brand-cream/8 px-3 py-2 text-xs font-medium text-brand-cream/90">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <motion.span
              animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full bg-emerald-400"
            />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span>Agenda online ativa</span>
        </div>

        {/* Mini perfil do gestor */}
        <div className="flex items-center gap-2.5 px-1.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange font-display text-xs font-extrabold text-white">
            GA
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-brand-cream">
              Gestor da Arena
            </p>
            <p className="truncate text-[11px] text-brand-cream/65">
              {arena.name}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-cream text-brand-ink">
      {/* Sidebar fixa Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-brand-green/15 lg:block">
        {sidebarContent}
      </aside>

      {/* Drawer lateral Mobile */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={APP_FAST}
              onClick={() => setMobileDrawerOpen(false)}
              className="absolute inset-0 bg-brand-green/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={APP_PANEL}
              className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Área Principal */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Topbar limpa */}
        <header className="sticky top-0 z-20 border-b border-brand-green/10 bg-brand-cream/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Abrir menu do painel"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-brand-green/15 bg-white text-brand-green lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-extrabold tracking-[-0.02em] text-brand-green sm:text-2xl">
                  {pageTitle}
                </h1>
                <p className="truncate text-xs text-brand-ink/65">
                  {getFormattedTodayFull()} · {arena.name}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={APP_FAST}
                onClick={() => openQuickModal('block')}
                aria-label="Bloquear horário"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-brand-green/20 bg-white text-xs font-semibold text-brand-green transition-colors hover:border-brand-green hover:bg-brand-cream-soft sm:h-auto sm:w-auto sm:px-4 sm:py-2.5"
              >
                <Lock className="h-4 w-4 text-brand-sage sm:h-3.5 sm:w-3.5" />
                <span className="hidden sm:inline">Bloquear horário</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={APP_FAST}
                onClick={() => openQuickModal('manual')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-orange px-3 py-2 text-xs font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,122,32,0.5)] transition-colors hover:bg-brand-orange-hover sm:px-4 sm:py-2.5"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span className="hidden sm:inline">Novo agendamento</span>
                <span className="sm:hidden">Agendar</span>
              </motion.button>
            </div>
          </div>
        </header>

        {/* Conteúdo */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Modal rápido da Topbar */}
      <OwnerQuickActionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        arena={arena}
        initialTab={modalTab}
        onSuccess={showToast}
      />

      <DemoDock />
      <Toast toast={toast} />
    </div>
  );
}

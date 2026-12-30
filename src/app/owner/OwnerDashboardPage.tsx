import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Tooltip from '@radix-ui/react-tooltip';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  Clock,
  Copy,
  Eye,
  MapPin,
  MoreHorizontal,
  Percent,
  Phone,
  TrendingUp,
  User,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { useDeuLiga } from '../../data/DeuLigaContext';
import { getIsoDateOffset } from '../../data/mockArenas';
import type { Booking } from '../../data/types';
import { APP_EASE, APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  FULL_DAY_TIME_SLOTS,
  copyTextToClipboard,
  formatCurrency,
  formatIsoDatePtBr,
} from '../player/playerUtils';

type ChartMetric = 'revenue' | 'occupancy';
type OriginFilter = 'all' | 'app' | 'manual';

const PAST_WEEK_BASELINE = [
  { label: 'Qui', revFactor: 0.72, occ: 54 },
  { label: 'Sex', revFactor: 0.94, occ: 76 },
  { label: 'Sáb', revFactor: 1.18, occ: 88 },
  { label: 'Dom', revFactor: 1.05, occ: 80 },
  { label: 'Seg', revFactor: 0.62, occ: 46 },
  { label: 'Ter', revFactor: 0.85, occ: 64 },
];

export function OwnerDashboardPage() {
  const {
    arenas,
    bookings,
    blockedSlots,
    selectedOwnerArenaId,
    cancelBooking,
  } = useDeuLiga();

  const arena =
    arenas.find((a) => a.id === selectedOwnerArenaId) ?? arenas[0];

  const [chartMetric, setChartMetric] = useState<ChartMetric>('revenue');
  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const todayIso = getIsoDateOffset(0);

  function showToast(text: string) {
    const id = Date.now();
    setToast({ id, text, tone: 'success' });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }

  // Reservas confirmadas de hoje para a arena ativa
  const todayBookings = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            b.arenaId === arena.id &&
            b.date === todayIso &&
            b.status === 'confirmed',
        )
        .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot)),
    [bookings, arena.id, todayIso],
  );

  const todayBlocked = useMemo(
    () =>
      blockedSlots.filter(
        (s) => s.arenaId === arena.id && s.date === todayIso,
      ),
    [blockedSlots, arena.id, todayIso],
  );

  const appBookings = todayBookings.filter((b) => b.origin === 'app');
  const manualBookings = todayBookings.filter((b) => b.origin === 'manual');

  const appRevenue = appBookings.reduce((sum, b) => sum + b.price, 0);
  const manualRevenue = manualBookings.reduce((sum, b) => sum + b.price, 0);
  const totalRevenue = appRevenue + manualRevenue;

  const totalRawSlots = arena.courts.length * FULL_DAY_TIME_SLOTS.length;
  const availableSlotsTotal = Math.max(1, totalRawSlots - todayBlocked.length);
  const occupancyPct = Math.min(
    100,
    Math.round((todayBookings.length / availableSlotsTotal) * 100),
  );
  const freeSlotsToday = Math.max(0, availableSlotsTotal - todayBookings.length);

  const appRatio =
    todayBookings.length > 0
      ? Math.round((appBookings.length / todayBookings.length) * 100)
      : 50;

  // Dados dos últimos 7 dias (com "Hoje" ao vivo do DeuLigaContext)
  const chartData = useMemo(() => {
    const baseRev = Math.max(totalRevenue, 950);
    const past = PAST_WEEK_BASELINE.map((day) => ({
      label: day.label,
      revenue: Math.round(baseRev * day.revFactor),
      occupancy: day.occ,
      isToday: false,
    }));
    return [
      ...past,
      {
        label: 'Hoje',
        revenue: totalRevenue,
        occupancy: occupancyPct,
        isToday: true,
      },
    ];
  }, [totalRevenue, occupancyPct]);

  const maxChartValue = useMemo(() => {
    if (chartMetric === 'occupancy') return 100;
    return Math.max(1, ...chartData.map((d) => d.revenue));
  }, [chartData, chartMetric]);

  const filteredTodayBookings = useMemo(() => {
    if (originFilter === 'all') return todayBookings;
    return todayBookings.filter((b) => b.origin === originFilter);
  }, [todayBookings, originFilter]);

  async function handleCopySummary(booking: Booking) {
    const court = arena.courts.find((c) => c.id === booking.courtId);
    const summary = `DeuLiga · ${arena.name} | ${court?.name ?? 'Quadra'} | ${formatIsoDatePtBr(booking.date)} às ${booking.timeSlot} | ${booking.playerName} (${booking.playerPhone}) | ${formatCurrency(booking.price)}`;
    await copyTextToClipboard(summary);
    showToast('Resumo da reserva copiado!');
  }

  function handleCancelBooking(booking: Booking) {
    cancelBooking(booking.id);
    setDetailBooking(null);
    showToast(`Reserva de ${booking.timeSlot} cancelada e horário liberado.`);
  }

  return (
    <Tooltip.Provider delayDuration={80}>
      <div className="space-y-6">
        {/* 4 KPI Cards (stagger curto de 0.025s) */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* KPI 1: Faturamento previsto hoje */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: APP_EASE, delay: 0 }}
            className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                Faturamento (hoje)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cream text-brand-orange">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <p className="font-display text-2xl font-extrabold tabular-nums text-brand-green sm:text-[1.75rem]">
                {formatCurrency(totalRevenue)}
              </p>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-green/10 px-2 py-0.5 text-[11px] font-semibold text-brand-green">
                <TrendingUp className="h-3 w-3 text-brand-orange" />
                +14%
              </span>
            </div>
            <p className="mt-2.5 text-xs text-brand-ink/70 tabular-nums">
              App: <strong className="text-brand-green">{formatCurrency(appRevenue)}</strong> ·
              Manual: <strong className="text-brand-green">{formatCurrency(manualRevenue)}</strong>
            </p>
          </motion.div>

          {/* KPI 2: Reservas hoje */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: APP_EASE, delay: 0.025 }}
            className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                Reservas hoje
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cream text-brand-orange">
                <CalendarCheck2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-brand-green sm:text-[1.75rem]">
              {todayBookings.length}
            </p>
            <div className="mt-3">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-brand-cream-soft">
                <div
                  style={{ width: `${appRatio}%` }}
                  className="bg-brand-orange transition-[width] duration-200"
                />
                <div
                  style={{ width: `${100 - appRatio}%` }}
                  className="bg-brand-green transition-[width] duration-200"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-brand-ink/65">
                <span>Via DeuLiga: {appBookings.length}</span>
                <span>Manual: {manualBookings.length}</span>
              </div>
            </div>
          </motion.div>

          {/* KPI 3: Taxa de ocupação */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: APP_EASE, delay: 0.05 }}
            className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                Taxa de ocupação
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cream text-brand-green">
                <Percent className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-brand-green sm:text-[1.75rem]">
              {occupancyPct}%
            </p>
            <div className="mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-brand-cream-soft">
                <div
                  style={{ width: `${occupancyPct}%` }}
                  className="h-full rounded-full bg-brand-green transition-[width] duration-200"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-brand-ink/65 tabular-nums">
                {todayBookings.length} de {availableSlotsTotal} horários úteis ocupados
              </p>
            </div>
          </motion.div>

          {/* KPI 4: Horários livres hoje */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: APP_EASE, delay: 0.075 }}
            className="flex flex-col justify-between rounded-2xl border border-brand-green/10 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                  Horários livres hoje
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cream text-brand-orange">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold tabular-nums text-brand-green sm:text-[1.75rem]">
                {freeSlotsToday}
              </p>
            </div>

            <Link
              to="/painel/agenda"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-orange transition-colors hover:text-brand-orange-hover"
            >
              Ver na agenda
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </section>

        {/* Linha principal: Gráfico 7 dias (7 cols) + Ocupação por quadra (5 cols) */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Esquerda: Gráfico de barras interativo 7 dias */}
          <div className="rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] sm:p-6 lg:col-span-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
                  Faturamento e Ocupação — Últimos 7 dias
                </h2>
                <p className="text-xs text-brand-ink/65">
                  Passe o mouse sobre cada dia para ver o detalhamento exato
                </p>
              </div>

              {/* Toggle Faturamento | Ocupação */}
              <div
                role="tablist"
                className="inline-flex rounded-xl border border-brand-green/12 bg-brand-cream p-1"
              >
                {(
                  [
                    { id: 'revenue', label: 'Faturamento (R$)' },
                    { id: 'occupancy', label: 'Ocupação (%)' },
                  ] as const
                ).map((item) => {
                  const active = chartMetric === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChartMetric(item.id)}
                      className={[
                        'relative cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                        active
                          ? 'text-brand-cream'
                          : 'text-brand-green/75 hover:text-brand-green',
                      ].join(' ')}
                    >
                      {active && (
                        <motion.span
                          layoutId="ownerChartMetric"
                          transition={APP_SPRING_SNAPPY}
                          className="absolute inset-0 rounded-lg bg-brand-green"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Barras verticais interativas com Radix Tooltip */}
            <div className="mt-7 grid h-56 grid-cols-7 items-end gap-2 border-b border-brand-green/10 pb-3 sm:gap-4">
              {chartData.map((day, idx) => {
                const value =
                  chartMetric === 'revenue' ? day.revenue : day.occupancy;
                const heightPct = Math.max(
                  8,
                  Math.round((value / maxChartValue) * 100),
                );
                const isHighlighted = hoveredBarIdx === idx || day.isToday;

                return (
                  <Tooltip.Root key={day.label}>
                    <Tooltip.Trigger asChild>
                      <div
                        onMouseEnter={() => setHoveredBarIdx(idx)}
                        onMouseLeave={() => setHoveredBarIdx(null)}
                        className="group flex h-full cursor-pointer flex-col items-center justify-end gap-2"
                      >
                        <span className="text-[11px] font-bold tabular-nums text-brand-green/80">
                          {chartMetric === 'revenue'
                            ? `${Math.round(day.revenue / 100) / 10}k`
                            : `${day.occupancy}%`}
                        </span>

                        <div className="flex h-40 w-full items-end justify-center">
                          <motion.div
                            initial={false}
                            animate={{ height: `${heightPct}%` }}
                            transition={APP_FAST}
                            className={[
                              'w-full max-w-[44px] rounded-t-xl transition-colors duration-150',
                              hoveredBarIdx === idx
                                ? 'bg-brand-orange shadow-[0_8px_20px_-6px_rgba(244,122,32,0.55)]'
                                : day.isToday
                                  ? 'bg-brand-orange/85'
                                  : 'bg-brand-green/85 group-hover:bg-brand-orange',
                            ].join(' ')}
                          />
                        </div>

                        <span
                          className={[
                            'text-xs font-semibold',
                            isHighlighted
                              ? 'text-brand-green'
                              : 'text-brand-ink/60',
                          ].join(' ')}
                        >
                          {day.label}
                        </span>
                      </div>
                    </Tooltip.Trigger>

                    <Tooltip.Portal>
                      <Tooltip.Content
                        sideOffset={8}
                        className="z-50 rounded-xl border border-brand-cream/15 bg-brand-green px-3 py-2 text-xs text-brand-cream shadow-lg"
                      >
                        <p className="font-display font-bold text-brand-orange">
                          {day.isToday ? 'Hoje (ao vivo)' : day.label}
                        </p>
                        <p className="mt-1 tabular-nums">
                          Faturamento:{' '}
                          <strong className="font-semibold">
                            {formatCurrency(day.revenue)}
                          </strong>
                        </p>
                        <p className="tabular-nums">
                          Ocupação:{' '}
                          <strong className="font-semibold">{day.occupancy}%</strong>
                        </p>
                        <Tooltip.Arrow className="fill-brand-green" />
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                );
              })}
            </div>
          </div>

          {/* Direita: Ocupação por Quadra (Hoje) */}
          <div className="rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
                  Ocupação por Quadra (Hoje)
                </h2>
                <p className="text-xs text-brand-ink/65">
                  Desempenho individual de cada espaço
                </p>
              </div>
              <Link
                to="/painel/quadras"
                className="text-xs font-semibold text-brand-orange hover:text-brand-orange-hover"
              >
                Gerenciar
              </Link>
            </div>

            <div className="mt-5 space-y-3.5">
              {arena.courts.map((court, idx) => {
                const courtBooked = todayBookings.filter(
                  (b) => b.courtId === court.id,
                ).length;
                const courtBlocked = todayBlocked.filter(
                  (s) => s.courtId === court.id,
                ).length;
                const courtAvail = Math.max(
                  1,
                  FULL_DAY_TIME_SLOTS.length - courtBlocked,
                );
                const courtPct = Math.min(
                  100,
                  Math.round((courtBooked / courtAvail) * 100),
                );
                const thumb = arena.images[idx % arena.images.length];

                return (
                  <div
                    key={court.id}
                    className="rounded-2xl border border-brand-green/10 bg-brand-cream/40 p-3.5 transition-colors hover:border-brand-green/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-green">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={court.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-display text-sm font-bold text-brand-green">
                            {court.name}
                          </p>
                          <span className="shrink-0 text-xs font-bold tabular-nums text-brand-green">
                            {formatCurrency(court.pricePerHour)}/h
                          </span>
                        </div>
                        <p className="text-xs text-brand-ink/65">
                          {court.sport} · {courtBooked} reservas hoje
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-cream-soft">
                        <div
                          style={{ width: `${courtPct}%` }}
                          className="h-full rounded-full bg-brand-orange transition-[width] duration-200"
                        />
                      </div>
                      <span className="w-9 text-right text-xs font-bold tabular-nums text-brand-green">
                        {courtPct}%
                      </span>
                      <Link
                        to={`/painel/agenda?court=${encodeURIComponent(court.id)}`}
                        className="text-xs font-semibold text-brand-green underline-offset-2 hover:text-brand-orange hover:underline"
                      >
                        Agenda
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Seção Inferior: Próximos jogos de hoje */}
        <section className="rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
                Próximos jogos de hoje
              </h2>
              <p className="text-xs text-brand-ink/65">
                Reservas feitas no Modo Jogador aparecem aqui instantaneamente
              </p>
            </div>

            {/* Filtros de origem com layoutId */}
            <div
              role="tablist"
              aria-label="Filtrar jogos por origem"
              className="inline-flex rounded-xl border border-brand-green/12 bg-brand-cream p-1"
            >
              {(
                [
                  { id: 'all', label: 'Todos', count: todayBookings.length },
                  { id: 'app', label: 'Via DeuLiga', count: appBookings.length },
                  { id: 'manual', label: 'Manual', count: manualBookings.length },
                ] as const
              ).map((tab) => {
                const active = originFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOriginFilter(tab.id)}
                    className={[
                      'relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                      active
                        ? 'text-brand-cream'
                        : 'text-brand-green/75 hover:text-brand-green',
                    ].join(' ')}
                  >
                    {active && (
                      <motion.span
                        layoutId="ownerBookingsOrigin"
                        transition={APP_SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-brand-green"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                    <span
                      className={[
                        'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                        active
                          ? 'bg-brand-cream/20 text-brand-cream'
                          : 'bg-brand-green/10 text-brand-green',
                      ].join(' ')}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTodayBookings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-brand-green/15 bg-brand-cream/40 px-6 py-10 text-center">
              <p className="font-display text-sm font-bold text-brand-green">
                Nenhuma reserva encontrada para este filtro hoje
              </p>
              <p className="mt-1 text-xs text-brand-ink/65">
                Use &quot;+ Novo agendamento&quot; no topo ou simule uma reserva no Modo Jogador.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-brand-green/8 overflow-hidden rounded-2xl border border-brand-green/10">
              {filteredTodayBookings.map((booking) => {
                const court = arena.courts.find((c) => c.id === booking.courtId);
                const isApp = booking.origin === 'app';

                return (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-3 bg-white px-4 py-3.5 transition-colors hover:bg-brand-cream/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex items-start gap-3.5 sm:items-center">
                      {/* Horário em destaque */}
                      <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-cream font-display text-sm font-extrabold tabular-nums text-brand-green">
                        {booking.timeSlot}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-sm font-bold text-brand-green">
                            {booking.playerName}
                          </p>
                          {isApp ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-[11px] font-semibold text-brand-orange">
                              <MapPin className="h-3 w-3" />
                              Via DeuLiga
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-brand-green/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-green">
                              Manual / Mensalista
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-brand-ink/70">
                          {court?.name ?? 'Quadra'} ({court?.sport}) · {booking.playerPhone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className="font-display text-sm font-extrabold tabular-nums text-brand-green">
                        {formatCurrency(booking.price)}
                      </span>

                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button
                            type="button"
                            aria-label={`Ações para reserva de ${booking.playerName}`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-brand-green/12 text-brand-ink/65 transition-colors hover:bg-brand-cream hover:text-brand-green"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Content
                            align="end"
                            sideOffset={6}
                            className="z-50 w-48 rounded-2xl border border-brand-green/12 bg-white p-1.5 shadow-xl focus:outline-none"
                          >
                            <DropdownMenu.Item
                              onSelect={() => setDetailBooking(booking)}
                              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-brand-green outline-none hover:bg-brand-cream"
                            >
                              <Eye className="h-3.5 w-3.5 text-brand-sage" />
                              Ver detalhes
                            </DropdownMenu.Item>
                            <DropdownMenu.Item
                              onSelect={() => handleCopySummary(booking)}
                              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-brand-green outline-none hover:bg-brand-cream"
                            >
                              <Copy className="h-3.5 w-3.5 text-brand-orange" />
                              Copiar resumo
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="my-1 h-px bg-brand-green/8" />
                            <DropdownMenu.Item
                              onSelect={() => handleCancelBooking(booking)}
                              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-brand-orange-hover outline-none hover:bg-brand-orange/10"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancelar reserva
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Modal de detalhes da reserva */}
        <Dialog.Root
          open={Boolean(detailBooking)}
          onOpenChange={(open) => {
            if (!open) setDetailBooking(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-brand-green/12 bg-white p-6 shadow-2xl focus:outline-none">
              {detailBooking && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Dialog.Title className="font-display text-lg font-bold text-brand-green">
                        Detalhes da reserva
                      </Dialog.Title>
                      <Dialog.Description className="text-xs text-brand-ink/65">
                        Código #{detailBooking.id}
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Fechar detalhes"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-brand-ink/60 hover:bg-brand-cream"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="mt-4 space-y-2.5 rounded-2xl bg-brand-cream p-4 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-brand-ink/65">
                        <User className="h-3.5 w-3.5 text-brand-orange" />
                        Cliente
                      </span>
                      <span className="font-semibold text-brand-green">
                        {detailBooking.playerName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-brand-ink/65">
                        <Phone className="h-3.5 w-3.5 text-brand-orange" />
                        Telefone
                      </span>
                      <span className="font-medium text-brand-green">
                        {detailBooking.playerPhone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-brand-ink/65">Quadra</span>
                      <span className="font-semibold text-brand-green">
                        {arena.courts.find((c) => c.id === detailBooking.courtId)?.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-brand-ink/65">Data e hora</span>
                      <span className="font-semibold tabular-nums text-brand-green">
                        {formatIsoDatePtBr(detailBooking.date)} · {detailBooking.timeSlot}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-brand-green/10 pt-2">
                      <span className="text-brand-ink/65">Valor</span>
                      <span className="font-display font-extrabold tabular-nums text-brand-orange">
                        {formatCurrency(detailBooking.price)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopySummary(detailBooking)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-green/15 px-4 py-2.5 text-xs font-semibold text-brand-green hover:bg-brand-cream"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copiar resumo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(detailBooking)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-orange-hover"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancelar reserva
                    </button>
                  </div>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        <Toast toast={toast} />
      </div>
    </Tooltip.Provider>
  );
}

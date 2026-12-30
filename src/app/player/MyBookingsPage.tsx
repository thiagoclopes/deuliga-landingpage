import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  CalendarPlus,
  Clock,
  Copy,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import { useDeuLiga } from '../../data/DeuLigaContext';
import type { Booking } from '../../data/types';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { APP_EASE, APP_FAST, APP_PANEL, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  addDaysToIso,
  buildWhatsAppInvite,
  copyTextToClipboard,
  formatCurrency,
  formatIsoDatePtBr,
  getSlotAvailability,
} from './playerUtils';

type BookingsTab = 'upcoming' | 'history';

export function MyBookingsPage() {
  const {
    arenas,
    bookings,
    blockedSlots,
    createBooking,
    cancelBooking,
  } = useDeuLiga();

  const [activeTab, setActiveTab] = useState<BookingsTab>('upcoming');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  function showToast(text: string, tone: 'success' | 'warning' = 'success') {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'confirmed')
        .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`)),
    [bookings],
  );

  const historyBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'cancelled')
        .sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`)),
    [bookings],
  );

  const visibleList =
    activeTab === 'upcoming' ? upcomingBookings : historyBookings;

  async function handleCopyInvite(booking: Booking) {
    const arena = arenas.find((a) => a.id === booking.arenaId);
    const court = arena?.courts.find((c) => c.id === booking.courtId);
    if (!arena || !court) return;

    const text = buildWhatsAppInvite({
      arenaName: arena.name,
      neighborhood: arena.neighborhood,
      courtName: court.name,
      sport: court.sport,
      date: booking.date,
      timeSlot: booking.timeSlot,
      playerName: booking.playerName,
    });

    const ok = await copyTextToClipboard(text);
    showToast(
      ok
        ? 'Convite copiado para o WhatsApp!'
        : 'Não foi possível copiar o convite.',
      ok ? 'success' : 'warning',
    );
  }

  function handleRepeatNextWeek(booking: Booking) {
    const nextDate = addDaysToIso(booking.date, 7);
    const status = getSlotAvailability(
      booking.arenaId,
      booking.courtId,
      nextDate,
      booking.timeSlot,
      bookings,
      blockedSlots,
    );

    if (status !== 'free') {
      showToast(
        `Horário ${booking.timeSlot} indisponível em ${formatIsoDatePtBr(nextDate)}.`,
        'warning',
      );
      return;
    }

    createBooking({
      arenaId: booking.arenaId,
      courtId: booking.courtId,
      date: nextDate,
      timeSlot: booking.timeSlot,
      playerName: booking.playerName,
      playerPhone: booking.playerPhone,
      price: booking.price,
      origin: 'app',
    });

    showToast(
      `Jogo repetido para ${formatIsoDatePtBr(nextDate)} às ${booking.timeSlot}!`,
    );
  }

  function handleCancel(booking: Booking) {
    cancelBooking(booking.id);
    showToast(
      `Reserva de ${booking.timeSlot} cancelada e horário liberado na agenda.`,
    );
  }

  return (
    <div className="space-y-6">
      {/* Topo + Abas */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] sm:flex-row sm:items-center sm:p-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-brand-green sm:text-[1.75rem]">
            Minhas reservas
          </h1>
          <p className="mt-1 text-sm text-brand-ink/70">
            Acompanhe seus horários confirmados, compartilhe com a galera ou repita na semana seguinte.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filtrar reservas"
          className="inline-flex w-full rounded-2xl border border-brand-green/12 bg-brand-cream p-1 sm:w-auto"
        >
          {(
            [
              {
                id: 'upcoming',
                label: 'Próximos jogos',
                mobileLabel: 'Próximos jogos',
                count: upcomingBookings.length,
              },
              {
                id: 'history',
                label: 'Cancelados / Histórico',
                mobileLabel: 'Histórico',
                count: historyBookings.length,
              },
            ] as const
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:flex-none sm:px-4 sm:text-sm',
                  isSelected
                    ? 'text-brand-cream'
                    : 'text-brand-green/75 hover:text-brand-green',
                ].join(' ')}
              >
                {isSelected && (
                  <motion.span
                    layoutId="myBookingsTab"
                    transition={APP_SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-brand-green"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </span>
                <span
                  className={[
                    'relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                    isSelected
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

      {/* Lista de reservas */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={APP_PANEL}
          className="space-y-4"
        >
          {visibleList.length === 0 ? (
            <div className="rounded-3xl border border-brand-green/10 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream-soft text-brand-orange">
                <Search className="h-5.5 w-5.5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-brand-green">
                {activeTab === 'upcoming'
                  ? 'Nenhum jogo agendado ainda'
                  : 'Nenhum cancelamento no histórico'}
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-brand-ink/70">
                {activeTab === 'upcoming'
                  ? 'Explore as arenas próximas e garanta o próximo racha em segundos.'
                  : 'Quando alguma reserva for cancelada, ela aparecerá aqui.'}
              </p>
              {activeTab === 'upcoming' && (
                <Link
                  to="/explorar"
                  className="mt-5 inline-flex items-center rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-orange-hover"
                >
                  Explorar arenas
                </Link>
              )}
            </div>
          ) : (
            visibleList.map((booking) => {
              const arena = arenas.find((a) => a.id === booking.arenaId);
              const court = arena?.courts.find((c) => c.id === booking.courtId);
              const isConfirmed = booking.status === 'confirmed';

              return (
                <motion.article
                  key={booking.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: APP_EASE }}
                  className="rounded-[24px] border border-brand-green/10 bg-white p-5 shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={[
                            'rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.05em]',
                            isConfirmed
                              ? 'bg-brand-green text-brand-cream'
                              : 'bg-brand-cream-soft text-brand-ink/60',
                          ].join(' ')}
                        >
                          {isConfirmed ? 'Confirmado' : 'Cancelado'}
                        </span>
                        {court && (
                          <span className="rounded-full bg-brand-cream px-2.5 py-0.5 text-xs font-semibold text-brand-green">
                            {court.sport}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/arena/${booking.arenaId}`}
                        className="mt-2.5 block font-display text-lg font-bold text-brand-green transition-colors hover:text-brand-orange sm:text-xl"
                      >
                        {arena?.name ?? 'Arena'}
                      </Link>
                      <p className="mt-0.5 text-sm text-brand-ink/75">
                        {court?.name ?? 'Quadra'} ·{' '}
                        <span className="inline-flex items-center gap-1 text-brand-ink/65">
                          <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                          {arena?.neighborhood}
                        </span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-brand-green sm:text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-brand-orange" />
                          {formatIsoDatePtBr(booking.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-brand-orange" />
                          {booking.timeSlot}
                        </span>
                        <span className="text-brand-ink/65 font-normal">
                          Reserva: {booking.playerName}
                        </span>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="font-display text-xl font-extrabold text-brand-green">
                        {formatCurrency(booking.price)}
                      </p>
                      <p className="text-xs text-brand-ink/60">1 hora de jogo</p>
                    </div>
                  </div>

                  {/* Ações */}
                  {isConfirmed && (
                    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-brand-green/8 pt-4">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        transition={APP_FAST}
                        onClick={() => handleCopyInvite(booking)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copiar convite
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        transition={APP_FAST}
                        onClick={() => handleRepeatNextWeek(booking)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-green/20 bg-brand-cream/60 px-3.5 py-2 text-xs font-semibold text-brand-green transition-colors hover:border-brand-green hover:bg-brand-cream-soft"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-brand-orange" />
                        Repetir na próxima semana
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        transition={APP_FAST}
                        onClick={() => handleCancel(booking)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-green/12 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink/70 transition-colors hover:border-brand-orange/40 hover:text-brand-orange-hover sm:ml-auto"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar reserva
                      </motion.button>
                    </div>
                  )}
                </motion.article>
              );
            })
          )}
        </motion.div>
      </AnimatePresence>

      <Toast toast={toast} />
    </div>
  );
}

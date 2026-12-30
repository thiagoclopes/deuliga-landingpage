import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import {
  Copy,
  Lock,
  MapPin,
  Phone,
  Plus,
  Unlock,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { useDeuLiga } from '../../data/DeuLigaContext';
import type { BlockedSlot, Booking } from '../../data/types';
import { APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  FULL_DAY_TIME_SLOTS,
  copyTextToClipboard,
  formatCurrency,
  formatIsoDatePtBr,
  getNext7Days,
} from '../player/playerUtils';
import { OwnerQuickActionModal } from './OwnerQuickActionModal';

export function OwnerSchedulePage() {
  const [searchParams] = useSearchParams();
  const {
    arenas,
    bookings,
    blockedSlots,
    selectedOwnerArenaId,
    cancelBooking,
    toggleBlockSlot,
  } = useDeuLiga();

  const arena =
    arenas.find((a) => a.id === selectedOwnerArenaId) ?? arenas[0];
  const days = useMemo(() => getNext7Days(), []);

  const initialCourtQuery = searchParams.get('court');

  const [selectedDate, setSelectedDate] = useState<string>(days[0].iso);
  const [courtFilter, setCourtFilter] = useState<string>(() => {
    if (
      initialCourtQuery &&
      arena.courts.some((c) => c.id === initialCourtQuery)
    ) {
      return initialCourtQuery;
    }
    return 'all';
  });
  const [mobileCourtId, setMobileCourtId] = useState<string>(
    arena.courts[0]?.id ?? '',
  );

  // Modais de interação
  const [freeCellTarget, setFreeCellTarget] = useState<{
    courtId: string;
    timeSlot: string;
  } | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedBlocked, setSelectedBlocked] = useState<BlockedSlot | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  function showToast(text: string) {
    const id = Date.now();
    setToast({ id, text, tone: 'success' });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }

  // Garante mobileCourtId válido caso troque de arena na Sidebar
  const activeMobileCourt =
    arena.courts.find((c) => c.id === mobileCourtId) ?? arena.courts[0];

  const desktopCourts = useMemo(() => {
    if (courtFilter === 'all') return arena.courts;
    const found = arena.courts.filter((c) => c.id === courtFilter);
    return found.length > 0 ? found : arena.courts;
  }, [arena.courts, courtFilter]);

  function findBooking(courtId: string, timeSlot: string): Booking | undefined {
    return bookings.find(
      (b) =>
        b.status === 'confirmed' &&
        b.arenaId === arena.id &&
        b.courtId === courtId &&
        b.date === selectedDate &&
        b.timeSlot === timeSlot,
    );
  }

  function findBlocked(courtId: string, timeSlot: string): BlockedSlot | undefined {
    return blockedSlots.find(
      (s) =>
        s.arenaId === arena.id &&
        s.courtId === courtId &&
        s.date === selectedDate &&
        s.timeSlot === timeSlot,
    );
  }

  async function handleCopyBooking(booking: Booking) {
    const court = arena.courts.find((c) => c.id === booking.courtId);
    await copyTextToClipboard(
      `DeuLiga · ${arena.name} | ${court?.name ?? 'Quadra'} | ${formatIsoDatePtBr(booking.date)} às ${booking.timeSlot} | ${booking.playerName} (${booking.playerPhone}) | ${formatCurrency(booking.price)}`,
    );
    showToast('Resumo da reserva copiado!');
  }

  function handleCancelSelectedBooking() {
    if (!selectedBooking) return;
    cancelBooking(selectedBooking.id);
    showToast(
      `Reserva de ${selectedBooking.timeSlot} cancelada — horário liberado no app.`,
    );
    setSelectedBooking(null);
  }

  function handleUnblockSelected() {
    if (!selectedBlocked) return;
    toggleBlockSlot(selectedBlocked);
    showToast(
      `Horário ${selectedBlocked.timeSlot} desbloqueado e liberado para reservas.`,
    );
    setSelectedBlocked(null);
  }

  function renderSlotCell(courtId: string, timeSlot: string) {
    const booking = findBooking(courtId, timeSlot);
    const blocked = findBlocked(courtId, timeSlot);

    if (booking) {
      const isApp = booking.origin === 'app';
      return (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={APP_FAST}
          onClick={() => setSelectedBooking(booking)}
          className={[
            'flex h-full min-h-[64px] w-full cursor-pointer flex-col justify-between rounded-xl border border-brand-green/12 border-l-[3px] p-2.5 text-left transition-shadow hover:shadow-sm',
            isApp
              ? 'border-l-brand-orange bg-brand-cream/70 hover:bg-brand-cream'
              : 'border-l-brand-green bg-white hover:bg-brand-cream/40',
          ].join(' ')}
        >
          <div className="flex items-start justify-between gap-1.5">
            <span className="truncate font-display text-xs font-bold text-brand-green">
              {booking.playerName}
            </span>
            <span
              className={[
                'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase',
                isApp
                  ? 'bg-brand-orange/15 text-brand-orange'
                  : 'bg-brand-green/10 text-brand-green',
              ].join(' ')}
            >
              {isApp ? 'App' : 'Manual'}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-brand-ink/65">
            <span className="truncate">{booking.playerPhone}</span>
            <span className="shrink-0 font-bold tabular-nums text-brand-green">
              {formatCurrency(booking.price)}
            </span>
          </div>
        </motion.button>
      );
    }

    if (blocked) {
      return (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={APP_FAST}
          onClick={() => setSelectedBlocked(blocked)}
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, rgba(18, 59, 42, 0.055) 0px, rgba(18, 59, 42, 0.055) 6px, transparent 6px, transparent 12px)',
          }}
          className="flex h-full min-h-[64px] w-full cursor-pointer flex-col items-start justify-center rounded-xl border border-dashed border-brand-sage/60 bg-brand-cream-soft/60 p-2.5 text-left transition-colors hover:border-brand-green/40"
        >
          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-green/80">
            <Lock className="h-3.5 w-3.5 text-brand-sage" />
            Bloqueado
          </span>
          <span className="mt-0.5 text-[11px] text-brand-ink/65">
            {blocked.reason || 'Indisponível'} · clique para liberar
          </span>
        </motion.button>
      );
    }

    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        transition={APP_FAST}
        onClick={() => setFreeCellTarget({ courtId, timeSlot })}
        className="group flex h-full min-h-[64px] w-full cursor-pointer items-center justify-center rounded-xl border border-dashed border-brand-green/12 bg-white/70 p-2 text-xs font-semibold text-transparent transition-colors hover:border-brand-orange/50 hover:bg-brand-cream/70 hover:text-brand-orange"
      >
        <span className="inline-flex items-center gap-1 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 text-brand-sage sm:text-brand-orange">
          <Plus className="h-3.5 w-3.5" />
          Reservar ou bloquear
        </span>
      </motion.button>
    );
  }

  return (
    <div className="space-y-5">
      {/* Barra de controle superior */}
      <section className="rounded-3xl border border-brand-green/10 bg-white p-4 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)] sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Seletor de 7 dias com layoutId="ownerAgendaDate" */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {days.map((day) => {
              const active = day.iso === selectedDate;
              return (
                <button
                  key={day.iso}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedDate(day.iso)}
                  className={[
                    'relative shrink-0 cursor-pointer rounded-xl border px-3.5 py-2 text-center transition-colors',
                    active
                      ? 'border-transparent text-brand-cream'
                      : 'border-brand-green/12 bg-brand-cream/40 text-brand-green hover:border-brand-green/25',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="ownerAgendaDate"
                      transition={APP_SPRING_SNAPPY}
                      className="absolute -inset-px rounded-xl bg-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 block text-[10px] font-semibold uppercase tracking-[0.05em] opacity-80">
                    {day.weekday}
                  </span>
                  <span className="relative z-10 font-display text-sm font-extrabold tabular-nums">
                    {day.shortDate}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filtro de quadra (desktop) + Legenda */}
          <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
            <select
              value={courtFilter}
              onChange={(e) => setCourtFilter(e.target.value)}
              aria-label="Filtrar quadra na agenda"
              className="hidden rounded-xl border border-brand-green/15 bg-brand-cream/50 px-3 py-2 text-xs font-semibold text-brand-green focus:border-brand-orange focus:bg-white focus:outline-none md:block"
            >
              <option value="all">Todas as quadras ({arena.courts.length})</option>
              {arena.courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.sport}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-brand-ink/70">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
                Via DeuLiga
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
                Manual
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-sage" />
                Bloqueado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-brand-green/25 bg-white" />
                Livre
              </span>
            </div>
          </div>
        </div>

        {/* Tabs de quadra no Mobile (<md) */}
        <div className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto border-t border-brand-green/8 pt-3 md:hidden">
          {arena.courts.map((court) => {
            const active = activeMobileCourt?.id === court.id;
            return (
              <button
                key={court.id}
                type="button"
                onClick={() => setMobileCourtId(court.id)}
                className={[
                  'relative shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors',
                  active
                    ? 'text-brand-cream'
                    : 'bg-brand-cream text-brand-green',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId="ownerMobileCourtTab"
                    transition={APP_SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-brand-green"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{court.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Grade Multi-Quadra Desktop (md+) */}
      <section className="hidden overflow-hidden rounded-3xl border border-brand-green/10 bg-white shadow-[0_10px_28px_-18px_rgba(18,59,42,0.14)] md:block">
        <div className="overflow-x-auto">
          <div
            className="grid min-w-[680px]"
            style={{
              gridTemplateColumns: `84px repeat(${desktopCourts.length}, minmax(200px, 1fr))`,
            }}
          >
            {/* Header da grade */}
            <div className="border-b border-r border-brand-green/10 bg-brand-cream/70 px-3 py-3.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-sage">
              Hora
            </div>
            {desktopCourts.map((court) => (
              <div
                key={court.id}
                className="border-b border-r border-brand-green/10 bg-brand-cream/70 px-4 py-3 last:border-r-0"
              >
                <p className="truncate font-display text-sm font-bold text-brand-green">
                  {court.name}
                </p>
                <p className="text-xs text-brand-ink/65">
                  {court.sport} · {formatCurrency(court.pricePerHour)}/h
                </p>
              </div>
            ))}

            {/* Linhas 08:00 às 22:00 */}
            {FULL_DAY_TIME_SLOTS.map((timeSlot) => (
              <div key={timeSlot} className="contents">
                <div className="flex items-center justify-center border-b border-r border-brand-green/8 bg-brand-cream/30 px-3 py-2 font-display text-xs font-bold tabular-nums text-brand-green/80">
                  {timeSlot}
                </div>
                {desktopCourts.map((court) => (
                  <div
                    key={`${court.id}-${timeSlot}`}
                    className="border-b border-r border-brand-green/8 p-1.5 last:border-r-0"
                  >
                    {renderSlotCell(court.id, timeSlot)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Grade 1 Quadra por vez no Mobile (<md) */}
      {activeMobileCourt && (
        <section className="space-y-2 md:hidden">
          <div className="flex items-center justify-between px-1">
            <p className="font-display text-sm font-bold text-brand-green">
              {activeMobileCourt.name} · {activeMobileCourt.sport}
            </p>
            <span className="text-xs font-bold text-brand-orange">
              {formatCurrency(activeMobileCourt.pricePerHour)}/h
            </span>
          </div>

          <div className="space-y-2">
            {FULL_DAY_TIME_SLOTS.map((timeSlot) => (
              <div key={timeSlot} className="flex items-stretch gap-2">
                <span className="flex w-14 shrink-0 items-center justify-center rounded-xl border border-brand-green/10 bg-white font-display text-xs font-bold tabular-nums text-brand-green">
                  {timeSlot}
                </span>
                <div className="min-w-0 flex-1">
                  {renderSlotCell(activeMobileCourt.id, timeSlot)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal: Slot Livre → Agendamento Manual ou Bloquear */}
      <OwnerQuickActionModal
        open={Boolean(freeCellTarget)}
        onOpenChange={(open) => {
          if (!open) setFreeCellTarget(null);
        }}
        arena={arena}
        initialTab="manual"
        initialCourtId={freeCellTarget?.courtId}
        initialDate={selectedDate}
        initialTimeSlot={freeCellTarget?.timeSlot}
        onSuccess={showToast}
      />

      {/* Modal: Slot Reservado → Detalhes + Cancelar */}
      <Dialog.Root
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-brand-green/12 bg-white p-6 shadow-2xl focus:outline-none">
            {selectedBooking && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={[
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                        selectedBooking.origin === 'app'
                          ? 'bg-brand-orange/15 text-brand-orange'
                          : 'bg-brand-green/10 text-brand-green',
                      ].join(' ')}
                    >
                      {selectedBooking.origin === 'app' && (
                        <MapPin className="h-3 w-3" />
                      )}
                      {selectedBooking.origin === 'app'
                        ? 'Via DeuLiga'
                        : 'Manual / Mensalista'}
                    </span>
                    <Dialog.Title className="mt-2 font-display text-lg font-bold text-brand-green">
                      {selectedBooking.playerName}
                    </Dialog.Title>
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
                      Quadra
                    </span>
                    <span className="font-semibold text-brand-green">
                      {arena.courts.find((c) => c.id === selectedBooking.courtId)?.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-brand-ink/65">
                      <Phone className="h-3.5 w-3.5 text-brand-orange" />
                      WhatsApp
                    </span>
                    <span className="font-medium text-brand-green">
                      {selectedBooking.playerPhone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-brand-ink/65">Data e hora</span>
                    <span className="font-semibold tabular-nums text-brand-green">
                      {formatIsoDatePtBr(selectedBooking.date)} · {selectedBooking.timeSlot}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-brand-green/10 pt-2">
                    <span className="text-brand-ink/65">Valor</span>
                    <span className="font-display font-extrabold tabular-nums text-brand-orange">
                      {formatCurrency(selectedBooking.price)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopyBooking(selectedBooking)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-brand-green/15 px-4 py-2.5 text-xs font-semibold text-brand-green hover:bg-brand-cream"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copiar resumo
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelSelectedBooking}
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

      {/* Modal: Slot Bloqueado → Desbloquear em 1 clique */}
      <Dialog.Root
        open={Boolean(selectedBlocked)}
        onOpenChange={(open) => {
          if (!open) setSelectedBlocked(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-brand-green/12 bg-white p-6 shadow-2xl focus:outline-none">
            {selectedBlocked && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-green">
                      <Lock className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <Dialog.Title className="font-display text-base font-bold text-brand-green">
                        Horário bloqueado
                      </Dialog.Title>
                      <Dialog.Description className="text-xs text-brand-ink/65">
                        {selectedBlocked.timeSlot} ·{' '}
                        {arena.courts.find((c) => c.id === selectedBlocked.courtId)?.name}
                      </Dialog.Description>
                    </div>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Fechar"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-brand-ink/60 hover:bg-brand-cream"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <p className="mt-4 rounded-xl bg-brand-cream p-3.5 text-xs text-brand-ink/80">
                  Motivo:{' '}
                  <strong className="text-brand-green">
                    {selectedBlocked.reason || 'Bloqueio manual'}
                  </strong>
                  . Ao desbloquear, este horário volta imediatamente para o catálogo do Jogador.
                </p>

                <div className="mt-5 flex justify-end gap-2">
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-brand-ink/70 hover:bg-brand-cream"
                    >
                      Manter bloqueado
                    </button>
                  </Dialog.Close>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={APP_FAST}
                    onClick={handleUnblockSelected}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-green px-4 py-2.5 text-xs font-semibold text-brand-cream hover:bg-brand-green-light"
                  >
                    <Unlock className="h-3.5 w-3.5 text-brand-orange" />
                    Desbloquear horário
                  </motion.button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Toast toast={toast} />
    </div>
  );
}

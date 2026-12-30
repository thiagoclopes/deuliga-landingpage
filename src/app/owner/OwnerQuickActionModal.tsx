import { useEffect, useMemo, useState, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { CalendarPlus, Lock, X } from 'lucide-react';
import { useDeuLiga } from '../../data/DeuLigaContext';
import type { Arena } from '../../data/types';
import { APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  FULL_DAY_TIME_SLOTS,
  formatCurrency,
  getNext7Days,
  getSlotAvailability,
} from '../player/playerUtils';

export type QuickActionTab = 'manual' | 'block';

const BLOCK_REASONS = ['Manutenção', 'Chuva', 'Evento fechado', 'Outro'] as const;

interface OwnerQuickActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  arena: Arena;
  initialTab?: QuickActionTab;
  initialCourtId?: string;
  initialDate?: string;
  initialTimeSlot?: string;
  onSuccess?: (message: string) => void;
}

export function OwnerQuickActionModal({
  open,
  onOpenChange,
  arena,
  initialTab = 'manual',
  initialCourtId,
  initialDate,
  initialTimeSlot,
  onSuccess,
}: OwnerQuickActionModalProps) {
  const { bookings, blockedSlots, createBooking, toggleBlockSlot } = useDeuLiga();
  const days = useMemo(() => getNext7Days(), []);

  const [tab, setTab] = useState<QuickActionTab>(initialTab);
  const [courtId, setCourtId] = useState<string>(
    initialCourtId || arena.courts[0]?.id || '',
  );
  const [date, setDate] = useState<string>(initialDate || days[0].iso);
  const [timeSlot, setTimeSlot] = useState<string>(initialTimeSlot || '18:00');

  // Agendamento manual
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [isMonthly, setIsMonthly] = useState(false);
  const [customPrice, setCustomPrice] = useState('');

  // Bloqueio
  const [blockReason, setBlockReason] = useState<string>('Manutenção');
  const [customReason, setCustomReason] = useState('');

  const [error, setError] = useState('');

  const selectedCourt =
    arena.courts.find((c) => c.id === courtId) ?? arena.courts[0];

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    const resolvedCourtId =
      initialCourtId && arena.courts.some((c) => c.id === initialCourtId)
        ? initialCourtId
        : arena.courts[0]?.id ?? '';
    setCourtId(resolvedCourtId);
    setDate(initialDate || days[0].iso);
    setTimeSlot(initialTimeSlot || '18:00');
    const court = arena.courts.find((c) => c.id === resolvedCourtId) ?? arena.courts[0];
    setCustomPrice(court ? String(court.pricePerHour) : '150');
    setPlayerName('');
    setPlayerPhone('');
    setIsMonthly(false);
    setBlockReason('Manutenção');
    setCustomReason('');
    setError('');
  }, [open, initialTab, initialCourtId, initialDate, initialTimeSlot, arena, days]);

  // Atualiza preço sugerido ao trocar de quadra
  useEffect(() => {
    if (selectedCourt) {
      setCustomPrice(String(selectedCourt.pricePerHour));
    }
  }, [selectedCourt]);

  const slotStatus = selectedCourt
    ? getSlotAvailability(
        arena.id,
        selectedCourt.id,
        date,
        timeSlot,
        bookings,
        blockedSlots,
      )
    : 'free';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCourt) return;

    if (slotStatus !== 'free') {
      setError(
        slotStatus === 'booked'
          ? 'Este horário já possui uma reserva confirmada.'
          : 'Este horário já está bloqueado.',
      );
      return;
    }

    if (tab === 'manual') {
      if (!playerName.trim()) {
        setError('Informe o nome do cliente ou grupo.');
        return;
      }
      const parsedPrice = Number(customPrice) || selectedCourt.pricePerHour;
      const finalName = isMonthly
        ? `${playerName.trim()} (Mensalista)`
        : playerName.trim();

      createBooking({
        arenaId: arena.id,
        courtId: selectedCourt.id,
        date,
        timeSlot,
        playerName: finalName,
        playerPhone: playerPhone.trim() || '(11) 99999-0000',
        price: parsedPrice,
        origin: 'manual',
      });

      onOpenChange(false);
      onSuccess?.(
        `Agendamento manual criado: ${selectedCourt.name} às ${timeSlot}.`,
      );
      return;
    }

    // Bloquear horário
    const finalReason =
      blockReason === 'Outro' && customReason.trim()
        ? customReason.trim()
        : blockReason;

    toggleBlockSlot({
      arenaId: arena.id,
      courtId: selectedCourt.id,
      date,
      timeSlot,
      reason: finalReason,
    });

    onOpenChange(false);
    onSuccess?.(
      `Horário ${timeSlot} bloqueado em ${selectedCourt.name} (${finalReason}).`,
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[26px] border border-brand-green/12 bg-white shadow-2xl focus:outline-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-brand-green/10 px-6 py-4">
            <div>
              <Dialog.Title className="font-display text-lg font-bold text-brand-green">
                {tab === 'manual' ? 'Novo agendamento manual' : 'Bloquear horário'}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-brand-ink/65">
                {arena.name} · sincronizado com o app em tempo real
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Fechar modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-brand-ink/60 hover:bg-brand-cream hover:text-brand-green"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {/* Abas com layoutId */}
            <div
              role="tablist"
              className="grid grid-cols-2 rounded-xl border border-brand-green/12 bg-brand-cream p-1"
            >
              {(
                [
                  { id: 'manual', label: 'Agendamento Manual', icon: CalendarPlus },
                  { id: 'block', label: 'Bloquear Horário', icon: Lock },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTab(item.id);
                      setError('');
                    }}
                    className={[
                      'relative flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors',
                      active
                        ? 'text-brand-cream'
                        : 'text-brand-green/75 hover:text-brand-green',
                    ].join(' ')}
                  >
                    {active && (
                      <motion.span
                        layoutId="ownerQuickModalTab"
                        transition={APP_SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-brand-green"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quadra + Data + Horário */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="owner-modal-court"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Quadra
                </label>
                <select
                  id="owner-modal-court"
                  value={courtId}
                  onChange={(e) => {
                    setCourtId(e.target.value);
                    setError('');
                  }}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-brand-cream/40 px-3 py-2.5 text-sm font-medium text-brand-green focus:border-brand-orange focus:bg-white focus:outline-none"
                >
                  {arena.courts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.sport} · {formatCurrency(c.pricePerHour)}/h)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="owner-modal-date"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Data
                </label>
                <select
                  id="owner-modal-date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setError('');
                  }}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-brand-cream/40 px-3 py-2.5 text-sm font-medium text-brand-green focus:border-brand-orange focus:bg-white focus:outline-none"
                >
                  {days.map((d) => (
                    <option key={d.iso} value={d.iso}>
                      {d.weekday}, {d.shortDate}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="owner-modal-time"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Horário
                </label>
                <select
                  id="owner-modal-time"
                  value={timeSlot}
                  onChange={(e) => {
                    setTimeSlot(e.target.value);
                    setError('');
                  }}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-brand-cream/40 px-3 py-2.5 text-sm font-medium text-brand-green focus:border-brand-orange focus:bg-white focus:outline-none"
                >
                  {FULL_DAY_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {tab === 'manual' ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="owner-modal-player"
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                  >
                    Nome do cliente ou grupo
                  </label>
                  <input
                    id="owner-modal-player"
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Ex.: Pelada dos Amigos"
                    className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="owner-modal-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                    >
                      Telefone / WhatsApp
                    </label>
                    <input
                      id="owner-modal-phone"
                      type="text"
                      value={playerPhone}
                      onChange={(e) => setPlayerPhone(e.target.value)}
                      placeholder="(11) 99000-0000"
                      className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="owner-modal-price"
                      className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                    >
                      Valor (R$)
                    </label>
                    <input
                      id="owner-modal-price"
                      type="number"
                      min={0}
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-brand-green focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-brand-green/10 bg-brand-cream/50 px-3.5 py-2.5 text-xs font-semibold text-brand-green">
                  <input
                    type="checkbox"
                    checked={isMonthly}
                    onChange={(e) => setIsMonthly(e.target.checked)}
                    className="h-4 w-4 accent-brand-orange"
                  />
                  Marcar como Mensalista
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage">
                  Motivo do bloqueio
                </p>
                <div className="flex flex-wrap gap-2">
                  {BLOCK_REASONS.map((reason) => {
                    const active = blockReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setBlockReason(reason)}
                        className={[
                          'cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                          active
                            ? 'border-brand-green bg-brand-green text-brand-cream'
                            : 'border-brand-green/15 bg-white text-brand-green hover:bg-brand-cream',
                        ].join(' ')}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>
                {blockReason === 'Outro' && (
                  <input
                    type="text"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Descreva o motivo..."
                    className="w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none"
                  />
                )}
              </div>
            )}

            {error && (
              <p className="text-xs font-semibold text-brand-orange-hover" role="alert">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-brand-green/10 pt-4">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-brand-ink/70 hover:bg-brand-cream hover:text-brand-green"
                >
                  Cancelar
                </button>
              </Dialog.Close>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={APP_FAST}
                className={[
                  'cursor-pointer rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors',
                  tab === 'manual'
                    ? 'bg-brand-orange hover:bg-brand-orange-hover'
                    : 'bg-brand-green hover:bg-brand-green-light',
                ].join(' ')}
              >
                {tab === 'manual' ? 'Confirmar agendamento' : 'Bloquear horário'}
              </motion.button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  Heart,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useDeuLiga } from '../../data/DeuLigaContext';
import type { Booking } from '../../data/types';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { APP_EASE, APP_FAST, APP_PANEL, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  FULL_DAY_TIME_SLOTS,
  buildWhatsAppInvite,
  copyTextToClipboard,
  formatCurrency,
  formatIsoDatePtBr,
  getNext7Days,
  getSlotAvailability,
} from './playerUtils';

export function ArenaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    arenas,
    bookings,
    blockedSlots,
    favoriteArenaIds,
    toggleFavorite,
    createBooking,
  } = useDeuLiga();

  const arena = arenas.find((item) => item.id === id);
  const days = useMemo(() => getNext7Days(), []);

  const initialCourtParam = searchParams.get('court');
  const initialSlotParam = searchParams.get('slot');

  const [selectedCourtId, setSelectedCourtId] = useState<string>(() => {
    if (!arena) return '';
    if (
      initialCourtParam &&
      arena.courts.some((c) => c.id === initialCourtParam)
    ) {
      return initialCourtParam;
    }
    return arena.courts[0]?.id ?? '';
  });

  const [selectedDate, setSelectedDate] = useState<string>(days[0].iso);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(
    initialSlotParam,
  );
  const [playerName, setPlayerName] = useState('Lucas Almeida');
  const [playerPhone, setPlayerPhone] = useState('(11) 98840-1122');
  const [formError, setFormError] = useState('');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sincroniza courtId caso a rota mude para outra arena
  useEffect(() => {
    if (!arena) return;
    const validCourt =
      initialCourtParam && arena.courts.some((c) => c.id === initialCourtParam)
        ? initialCourtParam
        : arena.courts[0]?.id ?? '';
    setSelectedCourtId(validCourt);
  }, [arena, initialCourtParam]);

  const selectedCourt =
    arena?.courts.find((c) => c.id === selectedCourtId) ?? arena?.courts[0];

  // Se o slot pré-selecionado deixar de estar livre (troca de data/quadra), limpa seleção
  useEffect(() => {
    if (!arena || !selectedCourt || !selectedSlot) return;
    const status = getSlotAvailability(
      arena.id,
      selectedCourt.id,
      selectedDate,
      selectedSlot,
      bookings,
      blockedSlots,
    );
    if (status !== 'free') {
      setSelectedSlot(null);
    }
  }, [arena, selectedCourt, selectedDate, selectedSlot, bookings, blockedSlots]);

  function showToast(text: string, tone: 'success' | 'warning' = 'success') {
    const idNum = Date.now();
    setToast({ id: idNum, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === idNum ? null : prev));
    }, 2600);
  }

  if (!arena || !selectedCourt) {
    return (
      <section className="rounded-3xl border border-brand-green/10 bg-white p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-brand-green">
          Arena não encontrada
        </h1>
        <p className="mt-2 text-sm text-brand-ink/70">
          O link pode estar desatualizado ou a arena foi removida.
        </p>
        <Link
          to="/explorar"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-orange-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Explorar
        </Link>
      </section>
    );
  }

  const isFavorite = favoriteArenaIds.includes(arena.id);

  function handleConfirmBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!arena || !selectedCourt) return;
    if (!selectedSlot) {
      setFormError('Selecione um horário livre na grade.');
      return;
    }
    if (!playerName.trim() || !playerPhone.trim()) {
      setFormError('Informe seu nome e WhatsApp para confirmar.');
      return;
    }

    const created = createBooking({
      arenaId: arena.id,
      courtId: selectedCourt.id,
      date: selectedDate,
      timeSlot: selectedSlot,
      playerName,
      playerPhone,
      price: selectedCourt.pricePerHour,
      origin: 'app',
    });

    setFormError('');
    setMobileSheetOpen(false);
    setSelectedSlot(null);
    setConfirmedBooking(created);
  }

  async function handleCopyInvite() {
    if (!confirmedBooking || !arena || !selectedCourt) return;
    const text = buildWhatsAppInvite({
      arenaName: arena.name,
      neighborhood: arena.neighborhood,
      courtName: selectedCourt.name,
      sport: selectedCourt.sport,
      date: confirmedBooking.date,
      timeSlot: confirmedBooking.timeSlot,
      playerName: confirmedBooking.playerName,
    });
    const ok = await copyTextToClipboard(text);
    showToast(
      ok
        ? 'Convite copiado! Agora é só colar no grupo do WhatsApp.'
        : 'Não foi possível copiar automaticamente.',
      ok ? 'success' : 'warning',
    );
  }

  const summaryForm = (
    <form onSubmit={handleConfirmBooking} noValidate className="space-y-4">
      {/* Resumo selecionado */}
      <div className="rounded-2xl bg-brand-cream p-4 text-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-display font-bold text-brand-green">
              {selectedCourt.name}
            </p>
            <p className="text-xs text-brand-ink/70">
              {selectedCourt.sport} · {selectedCourt.surface}
            </p>
          </div>
          <span className="font-display text-base font-extrabold text-brand-green">
            {formatCurrency(selectedCourt.pricePerHour)}
            <span className="text-xs font-medium text-brand-ink/65">/h</span>
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-brand-green/10 pt-3 text-xs font-semibold text-brand-green">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand-orange" />
            {formatIsoDatePtBr(selectedDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-brand-orange" />
            {selectedSlot ? `${selectedSlot} (1h)` : 'Escolha um horário'}
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="booking-player-name"
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
        >
          Seu nome
        </label>
        <input
          id="booking-player-name"
          type="text"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Ex.: Lucas Almeida"
          className="mt-1.5 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
        />
      </div>

      <div>
        <label
          htmlFor="booking-player-phone"
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
        >
          WhatsApp
        </label>
        <input
          id="booking-player-phone"
          type="text"
          value={playerPhone}
          onChange={(e) => setPlayerPhone(e.target.value)}
          placeholder="(11) 90000-0000"
          className="mt-1.5 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
        />
      </div>

      {formError && (
        <p className="text-xs font-semibold text-brand-orange-hover" role="alert">
          {formError}
        </p>
      )}

      <div className="flex items-center justify-between border-t border-brand-green/10 pt-3">
        <span className="text-sm font-medium text-brand-ink/75">Total estimado</span>
        <span className="font-display text-xl font-extrabold text-brand-green">
          {selectedSlot ? formatCurrency(selectedCourt.pricePerHour) : '—'}
        </span>
      </div>

      <motion.button
        type="submit"
        whileTap={{ scale: 0.98 }}
        transition={APP_FAST}
        disabled={!selectedSlot}
        className={[
          'w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white transition-colors',
          selectedSlot
            ? 'cursor-pointer bg-brand-orange shadow-[0_10px_25px_-8px_rgba(244,122,32,0.5)] hover:bg-brand-orange-hover'
            : 'cursor-not-allowed bg-brand-sage/60',
        ].join(' ')}
      >
        Confirmar Reserva
      </motion.button>
    </form>
  );

  return (
    <div className="pb-24 lg:pb-6">
      {/* Cabeçalho da Arena */}
      <div className="mb-6">
        <Link
          to="/explorar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green/80 transition-colors hover:text-brand-green"
        >
          <ArrowLeft className="h-4 w-4 text-brand-orange" />
          Voltar para Explorar
        </Link>

        <div className="mt-4 rounded-[28px] border border-brand-green/10 bg-white p-5 shadow-[0_12px_32px_-18px_rgba(18,59,42,0.14)] sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-brand-green sm:text-3xl">
                  {arena.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-cream-soft px-3 py-1 text-xs font-semibold text-brand-green">
                  <Star className="h-3.5 w-3.5 fill-brand-orange text-brand-orange" />
                  {arena.rating.toFixed(1).replace('.', ',')} ({arena.reviewsCount} avaliações)
                </span>
              </div>

              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-ink/70">
                <MapPin className="h-4 w-4 text-brand-orange" />
                {arena.neighborhood} · A {arena.distanceKm.toFixed(1).replace('.', ',')} km de você
              </p>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-brand-ink/80 sm:text-base">
                {arena.description}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={APP_SPRING_SNAPPY}
              onClick={() => toggleFavorite(arena.id)}
              aria-label={isFavorite ? 'Remover dos favoritos' : 'Favoritar arena'}
              aria-pressed={isFavorite}
              className={[
                'flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors',
                isFavorite
                  ? 'border-brand-orange/30 bg-brand-orange/10 text-brand-orange'
                  : 'border-brand-green/12 bg-brand-cream/70 text-brand-ink/60 hover:border-brand-green/25 hover:text-brand-green',
              ].join(' ')}
            >
              <Heart
                className={[
                  'h-5 w-5',
                  isFavorite ? 'fill-brand-orange text-brand-orange' : '',
                ].join(' ')}
              />
            </motion.button>
          </div>

          {/* Tags de estrutura (amenities) */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-brand-green/8 pt-4">
            {arena.amenities.map((amenity) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1 text-xs font-medium text-brand-green"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-brand-orange" />
                {amenity}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Principal: Seleção à esquerda + Resumo fixo à direita no desktop */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Seletor de Quadra */}
          <section className="rounded-[24px] border border-brand-green/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
              1. Escolha a quadra
            </h2>
            <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
              {arena.courts.map((court) => {
                const isSelected = court.id === selectedCourt.id;
                return (
                  <button
                    key={court.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedCourtId(court.id);
                      setFormError('');
                    }}
                    className={[
                      'relative cursor-pointer rounded-2xl border p-4 text-left transition-colors',
                      isSelected
                        ? 'border-transparent text-brand-cream'
                        : 'border-brand-green/12 bg-brand-cream/40 text-brand-ink hover:border-brand-green/25',
                    ].join(' ')}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="arenaCourtSelect"
                        transition={APP_SPRING_SNAPPY}
                        className="absolute -inset-px rounded-2xl bg-brand-green shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={[
                            'font-display text-sm font-bold',
                            isSelected ? 'text-brand-cream' : 'text-brand-green',
                          ].join(' ')}
                        >
                          {court.name}
                        </p>
                        <p
                          className={[
                            'mt-0.5 text-xs',
                            isSelected ? 'text-brand-cream/80' : 'text-brand-ink/70',
                          ].join(' ')}
                        >
                          {court.sport} · {court.surface}
                        </p>
                        <span
                          className={[
                            'mt-2 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold',
                            isSelected
                              ? 'bg-brand-cream/15 text-brand-cream'
                              : 'bg-brand-cream-soft text-brand-green',
                          ].join(' ')}
                        >
                          {court.covered ? 'Coberta' : 'Descoberta'}
                        </span>
                      </div>
                      <span
                        className={[
                          'font-display text-base font-extrabold whitespace-nowrap',
                          isSelected ? 'text-brand-orange' : 'text-brand-green',
                        ].join(' ')}
                      >
                        {formatCurrency(court.pricePerHour)}
                        <span className="text-[11px] font-medium opacity-75">/h</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Seletor de Data (Hoje + próximos 6 dias) */}
          <section className="rounded-[24px] border border-brand-green/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
              2. Escolha o dia
            </h2>
            <div className="mt-3.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
              {days.map((day) => {
                const isSelected = day.iso === selectedDate;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedDate(day.iso);
                      setFormError('');
                    }}
                    className={[
                      'relative cursor-pointer rounded-2xl border px-2 py-2.5 text-center transition-colors',
                      isSelected
                        ? 'border-transparent text-brand-cream'
                        : 'border-brand-green/12 bg-brand-cream/50 text-brand-green hover:border-brand-green/25',
                    ].join(' ')}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="arenaDateSelect"
                        transition={APP_SPRING_SNAPPY}
                        className="absolute -inset-px rounded-2xl bg-brand-green shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 block text-[11px] font-semibold uppercase tracking-[0.04em] opacity-80">
                      {day.weekday}
                    </span>
                    <span className="relative z-10 mt-0.5 block font-display text-lg font-extrabold leading-tight">
                      {day.dayNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Grade de horários (08:00 às 22:00) */}
          <section className="rounded-[24px] border border-brand-green/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-bold text-brand-green sm:text-lg">
                3. Horários disponíveis
              </h2>

              {/* Legenda */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-brand-ink/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-brand-green/35 bg-white" />
                  Livre
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
                  Selecionado
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-cream-soft ring-1 ring-brand-sage/40" />
                  Ocupado / Bloqueado
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {FULL_DAY_TIME_SLOTS.map((slot) => {
                const status = getSlotAvailability(
                  arena.id,
                  selectedCourt.id,
                  selectedDate,
                  slot,
                  bookings,
                  blockedSlots,
                );
                const isSelected = selectedSlot === slot && status === 'free';
                const isDisabled = status !== 'free';

                return (
                  <motion.button
                    key={slot}
                    type="button"
                    disabled={isDisabled}
                    whileTap={isDisabled ? undefined : { scale: 0.98 }}
                    transition={APP_FAST}
                    onClick={() => {
                      setSelectedSlot(slot);
                      setFormError('');
                    }}
                    className={[
                      'flex flex-col items-center justify-center rounded-2xl border px-3 py-3 text-center transition-colors',
                      isSelected
                        ? 'cursor-pointer border-brand-green bg-brand-green text-brand-cream shadow-sm'
                        : status === 'free'
                          ? 'cursor-pointer border-brand-green/15 bg-white text-brand-green hover:border-brand-orange hover:bg-brand-cream/60'
                          : 'cursor-not-allowed border-brand-green/8 bg-brand-cream-soft/80 text-brand-ink/45',
                    ].join(' ')}
                  >
                    <span className="font-display text-sm font-bold">{slot}</span>
                    <span
                      className={[
                        'mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.04em]',
                        isSelected
                          ? 'text-brand-orange'
                          : status === 'free'
                            ? 'text-brand-sage'
                            : 'text-brand-ink/45',
                      ].join(' ')}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3 w-3" />
                          Escolhido
                        </>
                      ) : status === 'free' ? (
                        'Livre'
                      ) : status === 'booked' ? (
                        'Reservado'
                      ) : (
                        <>
                          <Lock className="h-2.5 w-2.5" />
                          Bloqueado
                        </>
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Coluna Direita Desktop: Resumo fixo */}
        <aside className="hidden lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <div className="rounded-[24px] border border-brand-green/12 bg-white p-6 shadow-[0_14px_34px_-18px_rgba(18,59,42,0.18)]">
            <h2 className="font-display text-lg font-bold text-brand-green">
              Resumo da reserva
            </h2>
            <p className="mt-1 text-xs text-brand-ink/65">
              Confirmação imediata, sem aguardar resposta no WhatsApp.
            </p>
            <div className="mt-5">{summaryForm}</div>
          </div>
        </aside>
      </div>

      {/* Barra fixa mobile para abrir bottom sheet de resumo */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-green/12 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-brand-ink/65">
              {selectedSlot
                ? `${formatIsoDatePtBr(selectedDate)} às ${selectedSlot}`
                : 'Selecione um horário acima'}
            </p>
            <p className="font-display text-base font-extrabold text-brand-green">
              {selectedSlot ? formatCurrency(selectedCourt.pricePerHour) : selectedCourt.name}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            transition={APP_FAST}
            disabled={!selectedSlot}
            onClick={() => setMobileSheetOpen(true)}
            className={[
              'shrink-0 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors',
              selectedSlot
                ? 'cursor-pointer bg-brand-orange shadow-[0_8px_18px_-6px_rgba(244,122,32,0.5)]'
                : 'cursor-not-allowed bg-brand-sage/60',
            ].join(' ')}
          >
            Continuar
          </motion.button>
        </div>
      </div>

      {/* Bottom Sheet Mobile (AnimatePresence + APP_PANEL) */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={APP_FAST}
              onClick={() => setMobileSheetOpen(false)}
              className="absolute inset-0 bg-brand-green/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={APP_PANEL}
              className="relative z-10 w-full rounded-t-[28px] bg-white p-5 pb-7 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-brand-green">
                  Confirmar reserva
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Fechar resumo"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-brand-cream text-brand-green"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
              {summaryForm}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de Sucesso com Check SVG animado (0.35s) */}
      <AnimatePresence>
        {confirmedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={APP_FAST}
              onClick={() => setConfirmedBooking(null)}
              className="absolute inset-0 bg-brand-green/55 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-success-title"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={APP_PANEL}
              className="relative z-10 w-full max-w-md rounded-[28px] border border-brand-green/12 bg-white p-6 text-center shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                aria-label="Fechar confirmação"
                className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-brand-ink/50 hover:bg-brand-cream hover:text-brand-green"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {/* Check SVG animado (única exceção de 0.35s) */}
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-green shadow-md">
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    stroke="#F5F1E8"
                    strokeOpacity="0.22"
                    strokeWidth="2"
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
                      pathLength: { duration: 0.35, ease: APP_EASE, delay: 0.08 },
                      opacity: { duration: 0.12, delay: 0.08 },
                    }}
                  />
                </svg>
              </div>

              <h2
                id="booking-success-title"
                className="mt-4 font-display text-2xl font-extrabold text-brand-green"
              >
                Reserva confirmada!
              </h2>
              <p className="mt-1.5 text-sm text-brand-ink/75">
                Horário garantido na agenda da arena em tempo real.
              </p>

              <div className="mt-5 space-y-2 rounded-2xl bg-brand-cream p-4 text-left text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-brand-ink/65">Arena</span>
                  <span className="font-semibold text-brand-green">{arena.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-ink/65">Quadra</span>
                  <span className="font-semibold text-brand-green">{selectedCourt.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-brand-ink/65">Data e hora</span>
                  <span className="font-semibold text-brand-green">
                    {formatIsoDatePtBr(confirmedBooking.date)} · {confirmedBooking.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-t border-brand-green/10 pt-2">
                  <span className="text-brand-ink/65">Valor</span>
                  <span className="font-display font-extrabold text-brand-orange">
                    {formatCurrency(confirmedBooking.price)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  transition={APP_FAST}
                  onClick={handleCopyInvite}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(244,122,32,0.5)] hover:bg-brand-orange-hover"
                >
                  <Copy className="h-4 w-4" />
                  Copiar convite para a galera
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  transition={APP_FAST}
                  onClick={() => navigate('/minhas-reservas')}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-brand-green px-5 py-3 text-sm font-semibold text-brand-green hover:bg-brand-green/5"
                >
                  Ver minhas reservas
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Toast toast={toast} />
    </div>
  );
}

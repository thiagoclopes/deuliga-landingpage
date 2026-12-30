import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import {
  CalendarDays,
  CheckCircle2,
  Pencil,
  Plus,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { Toast, type ToastMessage } from '../../components/ui/Toast';
import { useDeuLiga } from '../../data/DeuLigaContext';
import { getIsoDateOffset } from '../../data/mockArenas';
import type { Court, SportType } from '../../data/types';
import { APP_EASE, APP_FAST } from '../../lib/motion';
import { formatCurrency } from '../player/playerUtils';

const SPORT_OPTIONS: SportType[] = [
  'Society',
  'Futsal',
  'Beach Tennis',
  'Vôlei',
  'Basquete',
];

export function OwnerCourtsPage() {
  const {
    arenas,
    bookings,
    selectedOwnerArenaId,
    addCourt,
    updateCourt,
  } = useDeuLiga();

  const arena =
    arenas.find((a) => a.id === selectedOwnerArenaId) ?? arenas[0];
  const todayIso = getIsoDateOffset(0);

  // Modal Editar Quadra
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editSurface, setEditSurface] = useState('');
  const [editCovered, setEditCovered] = useState(true);
  const [editStatus, setEditStatus] = useState<'active' | 'maintenance'>('active');

  // Modal Nova Quadra
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSport, setNewSport] = useState<SportType>('Society');
  const [newSurface, setNewSurface] = useState('Grama sintética Pro');
  const [newPrice, setNewPrice] = useState('170');
  const [newCovered, setNewCovered] = useState(true);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  function showToast(text: string) {
    const id = Date.now();
    setToast({ id, text, tone: 'success' });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2600);
  }

  function openEditModal(court: Court) {
    setEditingCourt(court);
    setEditName(court.name);
    setEditPrice(String(court.pricePerHour));
    setEditSurface(court.surface);
    setEditCovered(court.covered);
    setEditStatus(court.status ?? 'active');
  }

  function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCourt || !editName.trim()) return;
    const priceNum = Math.max(20, Number(editPrice) || editingCourt.pricePerHour);

    updateCourt(arena.id, editingCourt.id, {
      name: editName.trim(),
      pricePerHour: priceNum,
      surface: editSurface.trim() || editingCourt.surface,
      covered: editCovered,
      status: editStatus,
    });

    setEditingCourt(null);
    showToast(
      `Quadra atualizada (${editName.trim()} · ${formatCurrency(priceNum)}/h).`,
    );
  }

  function handleAddCourt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim()) return;
    const priceNum = Math.max(20, Number(newPrice) || 150);

    addCourt(arena.id, {
      name: newName.trim(),
      sport: newSport,
      surface: newSurface.trim() || 'Piso esportivo',
      pricePerHour: priceNum,
      covered: newCovered,
      status: 'active',
    });

    setNewOpen(false);
    setNewName('');
    showToast(`Quadra "${newName.trim()}" adicionada à ${arena.name}!`);
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.12)] sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-brand-green">
            Espaços cadastrados ({arena.courts.length})
          </h2>
          <p className="text-xs text-brand-ink/65 sm:text-sm">
            Alterações de preço ou novas quadras refletem imediatamente no catálogo do Jogador.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          transition={APP_FAST}
          onClick={() => setNewOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,122,32,0.5)] hover:bg-brand-orange-hover sm:text-sm"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Nova quadra
        </motion.button>
      </div>

      {/* Grid de cards fotográficos das quadras */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {arena.courts.map((court, idx) => {
          const photo = arena.images[idx % arena.images.length];
          const todayCount = bookings.filter(
            (b) =>
              b.arenaId === arena.id &&
              b.courtId === court.id &&
              b.date === todayIso &&
              b.status === 'confirmed',
          ).length;
          const isMaintenance = court.status === 'maintenance';

          return (
            <motion.article
              key={court.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: APP_EASE, delay: idx * 0.025 }}
              className="flex flex-col overflow-hidden rounded-[24px] border border-brand-green/10 bg-white shadow-[0_10px_28px_-18px_rgba(18,59,42,0.16)]"
            >
              {/* Foto no topo */}
              <div className="relative h-44 w-full overflow-hidden bg-brand-green">
                {photo && (
                  <img
                    src={photo}
                    alt={court.name}
                    className="h-full w-full object-cover"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20"
                  aria-hidden="true"
                />

                <span className="absolute left-3.5 top-3.5 rounded-full bg-brand-cream/92 px-3 py-1 text-xs font-bold text-brand-green backdrop-blur-md">
                  {court.sport}
                </span>

                <span
                  className={[
                    'absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md',
                    isMaintenance
                      ? 'bg-brand-orange text-white'
                      : 'bg-brand-green/90 text-brand-cream',
                  ].join(' ')}
                >
                  {isMaintenance ? (
                    <>
                      <Wrench className="h-3 w-3" />
                      Em manutenção
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      Ativa
                    </>
                  )}
                </span>
              </div>

              {/* Conteúdo */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-brand-green">
                      {court.name}
                    </h3>
                    <div className="shrink-0 text-right">
                      <span className="font-display text-lg font-extrabold tabular-nums text-brand-orange">
                        {formatCurrency(court.pricePerHour)}
                      </span>
                      <span className="text-xs text-brand-ink/60">/h</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-brand-ink/75">
                    <span className="rounded-lg bg-brand-cream px-2.5 py-1 font-medium">
                      Piso: <strong className="text-brand-green">{court.surface}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-brand-cream px-2.5 py-1 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5 text-brand-orange" />
                      {court.covered ? 'Coberta' : 'Descoberta'}
                    </span>
                  </div>

                  <p className="mt-3.5 flex items-center gap-1.5 text-xs font-semibold text-brand-green/80">
                    <CalendarDays className="h-3.5 w-3.5 text-brand-orange" />
                    {todayCount}{' '}
                    {todayCount === 1 ? 'reserva hoje' : 'reservas hoje'}
                  </p>
                </div>

                {/* Ações */}
                <div className="mt-5 flex items-center gap-2 border-t border-brand-green/8 pt-4">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={APP_FAST}
                    onClick={() => openEditModal(court)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-brand-green/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-brand-green transition-colors hover:border-brand-green hover:bg-brand-cream"
                  >
                    <Pencil className="h-3.5 w-3.5 text-brand-orange" />
                    Editar valor / detalhes
                  </motion.button>
                  <Link
                    to={`/painel/agenda?court=${encodeURIComponent(court.id)}`}
                    className="inline-flex items-center justify-center rounded-xl bg-brand-green px-3.5 py-2.5 text-xs font-semibold text-brand-cream transition-colors hover:bg-brand-green-light"
                  >
                    Agenda
                  </Link>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Modal: Editar Quadra */}
      <Dialog.Root
        open={Boolean(editingCourt)}
        onOpenChange={(open) => {
          if (!open) setEditingCourt(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-brand-green/12 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-center justify-between border-b border-brand-green/10 pb-3.5">
              <Dialog.Title className="font-display text-lg font-bold text-brand-green">
                Editar quadra
              </Dialog.Title>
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

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="edit-court-name"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Nome da quadra
                </label>
                <input
                  id="edit-court-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-court-price"
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                  >
                    Valor por hora (R$)
                  </label>
                  <input
                    id="edit-court-price"
                    type="number"
                    min={20}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm font-bold tabular-nums text-brand-green focus:border-brand-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-court-status"
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                  >
                    Status
                  </label>
                  <select
                    id="edit-court-status"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as 'active' | 'maintenance')
                    }
                    className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3 py-2.5 text-sm font-medium text-brand-green focus:border-brand-orange focus:outline-none"
                  >
                    <option value="active">Ativa</option>
                    <option value="maintenance">Em manutenção</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-court-surface"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Tipo de piso
                </label>
                <input
                  id="edit-court-surface"
                  type="text"
                  value={editSurface}
                  onChange={(e) => setEditSurface(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-brand-green/10 bg-brand-cream/50 px-3.5 py-2.5 text-xs font-semibold text-brand-green">
                <input
                  type="checkbox"
                  checked={editCovered}
                  onChange={(e) => setEditCovered(e.target.checked)}
                  className="h-4 w-4 accent-brand-orange"
                />
                Quadra coberta
              </label>

              <div className="flex justify-end gap-2 border-t border-brand-green/10 pt-4">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-brand-ink/70 hover:bg-brand-cream"
                  >
                    Cancelar
                  </button>
                </Dialog.Close>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  transition={APP_FAST}
                  className="cursor-pointer rounded-xl bg-brand-orange px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-orange-hover"
                >
                  Salvar alterações
                </motion.button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Modal: Nova Quadra */}
      <Dialog.Root open={newOpen} onOpenChange={setNewOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[26px] border border-brand-green/12 bg-white p-6 shadow-2xl focus:outline-none">
            <div className="flex items-center justify-between border-b border-brand-green/10 pb-3.5">
              <Dialog.Title className="font-display text-lg font-bold text-brand-green">
                Cadastrar nova quadra
              </Dialog.Title>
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

            <form onSubmit={handleAddCourt} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="new-court-name"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Nome da quadra
                </label>
                <input
                  id="new-court-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex.: Quadra Beach 01"
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-court-sport"
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                  >
                    Modalidade
                  </label>
                  <select
                    id="new-court-sport"
                    value={newSport}
                    onChange={(e) => setNewSport(e.target.value as SportType)}
                    className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3 py-2.5 text-sm font-medium text-brand-green focus:border-brand-orange focus:outline-none"
                  >
                    {SPORT_OPTIONS.map((sport) => (
                      <option key={sport} value={sport}>
                        {sport}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-court-price"
                    className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                  >
                    Valor/hora (R$)
                  </label>
                  <input
                    id="new-court-price"
                    type="number"
                    min={20}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm font-bold tabular-nums text-brand-green focus:border-brand-orange focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-court-surface"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-brand-sage"
                >
                  Tipo de piso
                </label>
                <input
                  id="new-court-surface"
                  type="text"
                  value={newSurface}
                  onChange={(e) => setNewSurface(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-brand-green/15 bg-white px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-orange focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-brand-green/10 bg-brand-cream/50 px-3.5 py-2.5 text-xs font-semibold text-brand-green">
                <input
                  type="checkbox"
                  checked={newCovered}
                  onChange={(e) => setNewCovered(e.target.checked)}
                  className="h-4 w-4 accent-brand-orange"
                />
                Quadra coberta
              </label>

              <div className="flex justify-end gap-2 border-t border-brand-green/10 pt-4">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-semibold text-brand-ink/70 hover:bg-brand-cream"
                  >
                    Cancelar
                  </button>
                </Dialog.Close>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  transition={APP_FAST}
                  className="cursor-pointer rounded-xl bg-brand-orange px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-orange-hover"
                >
                  Cadastrar quadra
                </motion.button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Toast toast={toast} />
    </div>
  );
}

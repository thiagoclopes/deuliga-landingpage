import { LayoutDashboard } from 'lucide-react';
import { useDeuLiga } from '../../data/DeuLigaContext';
import { Button } from '../../components/ui/Button';

export function OwnerDashboardPage() {
  const { arenas, bookings, selectedOwnerArenaId } = useDeuLiga();
  const arena = arenas.find((item) => item.id === selectedOwnerArenaId) ?? arenas[0];
  const arenaBookings = bookings.filter(
    (b) => b.arenaId === arena?.id && b.status === 'confirmed',
  );

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-brand-green/10 bg-white p-7 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-brand-cream">
          <LayoutDashboard className="h-3.5 w-3.5 text-brand-orange" />
          Painel do Dono · /painel
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-brand-green sm:text-3xl">
          Visão geral — {arena?.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-ink/75 sm:text-base">
          Placeholder de validação do painel.{' '}
          <strong className="text-brand-green">{arena?.courts.length ?? 0} quadras</strong>{' '}
          cadastradas ·{' '}
          <strong className="text-brand-green">{arenaBookings.length} reservas confirmadas</strong>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" size="sm" to="/painel/agenda">
            Abrir Agenda
          </Button>
          <Button variant="secondary" size="sm" to="/painel/quadras">
            Gerenciar Quadras
          </Button>
        </div>
      </div>
    </section>
  );
}

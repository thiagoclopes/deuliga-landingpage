import { useMemo, useRef, useState, type ComponentType } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import * as Slider from '@radix-ui/react-slider';
import { motion } from 'motion/react';
import {
  Check,
  CircleDot,
  Clock,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  Sun,
  Trophy,
  Volleyball,
  X,
} from 'lucide-react';

function BasketballIcon({ className = '' }: { className?: string }) {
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
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19" />
      <path d="M12 2.5v19" />
      <path d="M5.5 5.5c3.5 3.5 3.5 9.5 0 13" />
      <path d="M18.5 5.5c-3.5 3.5-3.5 9.5 0 13" />
    </svg>
  );
}
import { useDeuLiga } from '../../data/DeuLigaContext';
import type { AmenityType, SportType } from '../../data/types';
import { APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';
import { ArenaPhotoCard } from './ArenaPhotoCard';
import { LeafletArenaMap } from './LeafletArenaMap';
import {
  formatCurrency,
  getMinArenaPrice,
  getNextFreeSlotsForArenaToday,
} from './playerUtils';

type SportFilter = 'Todas' | SportType;

const CATEGORY_ITEMS: {
  id: SportFilter;
  label: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'Todas', label: 'Todas', icon: LayoutGrid },
  { id: 'Society', label: 'Society', icon: CircleDot },
  { id: 'Futsal', label: 'Futsal', icon: Trophy },
  { id: 'Beach Tennis', label: 'Beach Tennis', icon: Sun },
  { id: 'Vôlei', label: 'Vôlei', icon: Volleyball },
  { id: 'Basquete', label: 'Basquete', icon: BasketballIcon },
];

const ALL_AMENITIES: AmenityType[] = [
  'Coberta',
  'Estacionamento',
  'Iluminação LED',
  'Vestiário',
  'Churrasqueira',
];

const PRICE_MIN = 80;
const PRICE_MAX = 260;

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { arenas, bookings, blockedSlots, favoriteArenaIds, toggleFavorite } =
    useDeuLiga();

  // Parâmetros sincronizados com a barra de busca do AppNavbar
  const query = searchParams.get('q') ?? '';
  const sportFilter =
    (searchParams.get('sport') as SportFilter | null) ?? 'Todas';
  const onlyFreeToday = searchParams.get('today') === '1';

  // Filtros avançados (Dialog de Filtros)
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([
    PRICE_MIN,
    PRICE_MAX,
  ]);
  const [selectedAmenities, setSelectedAmenities] = useState<AmenityType[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Estado visual da lista ↔ mapa
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [hoveredArenaId, setHoveredArenaId] = useState<string | null>(null);
  const [selectedArenaId, setSelectedArenaId] = useState<string | null>(null);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  function updateUrlParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  }

  // Pré-calcula próximos 3 horários livres hoje por arena
  const slotsByArenaId = useMemo(() => {
    const map: Record<string, ReturnType<typeof getNextFreeSlotsForArenaToday>> = {};
    for (const arena of arenas) {
      map[arena.id] = getNextFreeSlotsForArenaToday(
        arena,
        bookings,
        blockedSlots,
        3,
      );
    }
    return map;
  }, [arenas, bookings, blockedSlots]);

  const filteredArenas = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return arenas.filter((arena) => {
      if (normalizedQuery) {
        const matchesText =
          arena.name.toLowerCase().includes(normalizedQuery) ||
          arena.neighborhood.toLowerCase().includes(normalizedQuery) ||
          arena.sports.some((s) => s.toLowerCase().includes(normalizedQuery));
        if (!matchesText) return false;
      }

      if (sportFilter !== 'Todas' && !arena.sports.includes(sportFilter)) {
        return false;
      }

      // Faixa de preço: arena passa se tiver ao menos 1 quadra dentro do intervalo
      const hasCourtInPrice = arena.courts.some(
        (c) => c.pricePerHour >= priceRange[0] && c.pricePerHour <= priceRange[1],
      );
      if (!hasCourtInPrice) return false;

      // Comodidades selecionadas
      if (selectedAmenities.length > 0) {
        const hasAllAmenities = selectedAmenities.every((am) =>
          arena.amenities.includes(am),
        );
        if (!hasAllAmenities) return false;
      }

      if (onlyFreeToday && (slotsByArenaId[arena.id]?.length ?? 0) === 0) {
        return false;
      }

      if (onlyFavorites && !favoriteArenaIds.includes(arena.id)) {
        return false;
      }

      return true;
    });
  }, [
    arenas,
    query,
    sportFilter,
    priceRange,
    selectedAmenities,
    onlyFreeToday,
    onlyFavorites,
    favoriteArenaIds,
    slotsByArenaId,
  ]);

  const activeAdvancedCount =
    selectedAmenities.length +
    (priceRange[0] > PRICE_MIN || priceRange[1] < PRICE_MAX ? 1 : 0) +
    (onlyFreeToday ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  function toggleAmenity(amenity: AmenityType) {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity],
    );
  }

  function clearAllFilters() {
    setPriceRange([PRICE_MIN, PRICE_MAX]);
    setSelectedAmenities([]);
    setOnlyFavorites(false);
    setSearchParams({}, { replace: true });
  }

  function handleSelectPin(arenaId: string | null) {
    setSelectedArenaId(arenaId);
    if (arenaId && mobileView === 'list') {
      const cardEl = cardRefs.current[arenaId];
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  const minFilteredPrice =
    filteredArenas.length > 0
      ? Math.min(...filteredArenas.map(getMinArenaPrice))
      : null;

  return (
    <div className="space-y-5">
      {/* Barra horizontal de categorias (Airbnb-style) + Botão Filtros */}
      <div className="flex flex-col gap-3 border-b border-brand-green/10 pb-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Categorias com ícone + indicador inferior layoutId */}
        <div
          role="tablist"
          aria-label="Filtrar por modalidade esportiva"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto overflow-y-hidden sm:gap-2"
        >
          {CATEGORY_ITEMS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = sportFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() =>
                  updateUrlParam('sport', cat.id === 'Todas' ? null : cat.id)
                }
                className={[
                  'relative flex shrink-0 cursor-pointer flex-col items-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition-colors sm:flex-row sm:gap-2 sm:px-3.5 sm:py-2.5',
                  isSelected
                    ? 'text-brand-green'
                    : 'text-brand-ink/60 hover:text-brand-green',
                ].join(' ')}
              >
                <Icon
                  className={[
                    'h-4 w-4 transition-colors',
                    isSelected ? 'text-brand-orange' : 'text-brand-sage',
                  ].join(' ')}
                />
                <span className="whitespace-nowrap">{cat.label}</span>
                {isSelected && (
                  <motion.span
                    layoutId="playerSportFilter"
                    transition={APP_SPRING_SNAPPY}
                    className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-brand-green"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Direita: Mobile toggle [ Lista | Mapa ] + Botão Filtros (Radix Dialog) */}
        <div className="flex items-center justify-between gap-2.5 sm:justify-end">
          {/* Mobile toggle Lista | Mapa */}
          <div
            role="tablist"
            aria-label="Alternar visualização entre lista e mapa"
            className="inline-flex rounded-xl border border-brand-green/12 bg-white p-1 lg:hidden"
          >
            {(
              [
                { id: 'list', label: 'Lista', icon: List },
                { id: 'map', label: 'Mapa', icon: MapIcon },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSelected = mobileView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setMobileView(tab.id)}
                  className={[
                    'relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                    isSelected
                      ? 'text-brand-cream'
                      : 'text-brand-green/75 hover:text-brand-green',
                  ].join(' ')}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="exploreViewMode"
                      transition={APP_SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-brand-green"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Botão Filtros + Radix Dialog */}
          <Dialog.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
            <Dialog.Trigger asChild>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={APP_FAST}
                className={[
                  'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  activeAdvancedCount > 0
                    ? 'border-brand-green bg-brand-green text-brand-cream shadow-xs'
                    : 'border-brand-green/15 bg-white text-brand-green hover:border-brand-green/35',
                ].join(' ')}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filtros</span>
                {activeAdvancedCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange px-1.5 text-[11px] font-bold text-white">
                    {activeAdvancedCount}
                  </span>
                )}
              </motion.button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-green/50 backdrop-blur-xs" />
              <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[28px] border border-brand-green/12 bg-white shadow-2xl focus:outline-none">
                {/* Header do Dialog */}
                <div className="flex items-center justify-between border-b border-brand-green/10 px-6 py-4">
                  <Dialog.Title className="font-display text-lg font-bold text-brand-green">
                    Filtros
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Fechar filtros"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-brand-ink/60 transition-colors hover:bg-brand-cream hover:text-brand-green"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </Dialog.Close>
                </div>

                {/* Corpo do Dialog */}
                <div className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-5">
                  {/* Faixa de preço (Radix Slider duplo) */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-brand-green">
                        Faixa de preço por hora
                      </h3>
                      <span className="text-xs font-semibold text-brand-orange">
                        {formatCurrency(priceRange[0])} – {formatCurrency(priceRange[1])}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-brand-ink/60">
                      Valores médios de locação por hora na região
                    </p>

                    <div className="mt-5 px-1">
                      <Slider.Root
                        value={priceRange}
                        min={PRICE_MIN}
                        max={PRICE_MAX}
                        step={5}
                        minStepsBetweenThumbs={2}
                        onValueChange={(vals) => {
                          if (vals.length === 2) {
                            setPriceRange([vals[0], vals[1]]);
                          }
                        }}
                        aria-label="Faixa de preço por hora"
                        className="relative flex h-5 w-full touch-none select-none items-center"
                      >
                        <Slider.Track className="relative h-1.5 grow rounded-full bg-brand-cream-soft">
                          <Slider.Range className="absolute h-full rounded-full bg-brand-orange" />
                        </Slider.Track>
                        <Slider.Thumb
                          aria-label="Preço mínimo"
                          className="block h-5 w-5 cursor-pointer rounded-full border-2 border-brand-green bg-white shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                        />
                        <Slider.Thumb
                          aria-label="Preço máximo"
                          className="block h-5 w-5 cursor-pointer rounded-full border-2 border-brand-green bg-white shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                        />
                      </Slider.Root>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-brand-green/12 bg-brand-cream/50 px-3 py-2">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-brand-sage">
                          Mínimo
                        </span>
                        <span className="font-display text-sm font-bold text-brand-green">
                          {formatCurrency(priceRange[0])}
                        </span>
                      </div>
                      <div className="rounded-xl border border-brand-green/12 bg-brand-cream/50 px-3 py-2">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-brand-sage">
                          Máximo
                        </span>
                        <span className="font-display text-sm font-bold text-brand-green">
                          {formatCurrency(priceRange[1])}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Estrutura / Comodidades */}
                  <div className="border-t border-brand-green/10 pt-5">
                    <h3 className="font-display text-sm font-bold text-brand-green">
                      Estrutura da arena
                    </h3>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      {ALL_AMENITIES.map((amenity) => {
                        const checked = selectedAmenities.includes(amenity);
                        return (
                          <button
                            key={amenity}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggleAmenity(amenity)}
                            className={[
                              'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors',
                              checked
                                ? 'border-brand-green bg-brand-green text-brand-cream'
                                : 'border-brand-green/14 bg-white text-brand-green hover:bg-brand-cream/70',
                            ].join(' ')}
                          >
                            <span
                              className={[
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                                checked
                                  ? 'border-brand-orange bg-brand-orange text-white'
                                  : 'border-brand-sage/70 bg-white',
                              ].join(' ')}
                            >
                              {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                            <span>{amenity}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Toggles rápidos */}
                  <div className="space-y-2.5 border-t border-brand-green/10 pt-5">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={onlyFreeToday}
                      onClick={() =>
                        updateUrlParam('today', onlyFreeToday ? null : '1')
                      }
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-brand-green/12 bg-brand-cream/40 px-4 py-3 text-left transition-colors hover:bg-brand-cream"
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="h-4.5 w-4.5 text-brand-orange" />
                        <div>
                          <p className="text-sm font-semibold text-brand-green">
                            Apenas com horário hoje
                          </p>
                          <p className="text-xs text-brand-ink/65">
                            Exibir somente arenas com vagas livres hoje
                          </p>
                        </div>
                      </div>
                      <span
                        className={[
                          'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors',
                          onlyFreeToday ? 'bg-brand-green' : 'bg-brand-sage/45',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'mt-0.5 inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                            onlyFreeToday ? 'translate-x-5.5' : 'translate-x-0.5',
                          ].join(' ')}
                        />
                      </span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={onlyFavorites}
                      onClick={() => setOnlyFavorites((v) => !v)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-brand-green/12 bg-brand-cream/40 px-4 py-3 text-left transition-colors hover:bg-brand-cream"
                    >
                      <div className="flex items-center gap-3">
                        <Heart className="h-4.5 w-4.5 text-brand-orange" />
                        <div>
                          <p className="text-sm font-semibold text-brand-green">
                            Apenas favoritas
                          </p>
                          <p className="text-xs text-brand-ink/65">
                            Mostrar apenas as arenas que você marcou com coração
                          </p>
                        </div>
                      </div>
                      <span
                        className={[
                          'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors',
                          onlyFavorites ? 'bg-brand-orange' : 'bg-brand-sage/45',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'mt-0.5 inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                            onlyFavorites ? 'translate-x-5.5' : 'translate-x-0.5',
                          ].join(' ')}
                        />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Rodapé do Dialog */}
                <div className="flex items-center justify-between border-t border-brand-green/10 bg-brand-cream/60 px-6 py-4">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="cursor-pointer text-sm font-semibold text-brand-green underline-offset-4 hover:underline"
                  >
                    Limpar tudo
                  </button>
                  <Dialog.Close asChild>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      transition={APP_FAST}
                      className="cursor-pointer rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_-6px_rgba(244,122,32,0.5)] hover:bg-brand-orange-hover"
                    >
                      Mostrar {filteredArenas.length}{' '}
                      {filteredArenas.length === 1 ? 'arena' : 'arenas'}
                    </motion.button>
                  </Dialog.Close>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>

      {/* Linha discreta de resumo de resultados */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-ink/70 sm:text-sm">
        <p>
          <strong className="font-semibold text-brand-green">
            {filteredArenas.length}{' '}
            {filteredArenas.length === 1 ? 'arena encontrada' : 'arenas encontradas'}
          </strong>
          {sportFilter !== 'Todas' ? ` em ${sportFilter}` : ''}
          {query.trim() ? ` para "${query.trim()}"` : ''}
          {minFilteredPrice !== null
            ? ` · a partir de ${formatCurrency(minFilteredPrice)}/h`
            : ''}
        </p>
        {(activeAdvancedCount > 0 || sportFilter !== 'Todas' || query.trim()) && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="cursor-pointer text-xs font-semibold text-brand-orange hover:text-brand-orange-hover"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Split-screen real: ~58% lista (7 cols) / ~42% mapa sticky (5 cols) */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Lista de Arenas */}
        <div
          className={[
            'space-y-4 lg:col-span-7',
            mobileView === 'map' ? 'hidden lg:block' : 'block',
          ].join(' ')}
        >
          {filteredArenas.length === 0 ? (
            <div className="rounded-3xl border border-brand-green/10 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-cream-soft text-brand-orange">
                <Search className="h-5.5 w-5.5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-brand-green">
                Nenhuma arena encontrada com esses filtros
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-brand-ink/70">
                Ajuste a faixa de preço ou remova alguma comodidade para ver mais opções.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 cursor-pointer rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-hover"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            filteredArenas.map((arena) => (
              <ArenaPhotoCard
                key={arena.id}
                arena={arena}
                freeSlots={slotsByArenaId[arena.id] ?? []}
                isFavorite={favoriteArenaIds.includes(arena.id)}
                isHighlighted={
                  hoveredArenaId === arena.id || selectedArenaId === arena.id
                }
                onToggleFavorite={toggleFavorite}
                onHoverChange={setHoveredArenaId}
                onSelect={setSelectedArenaId}
                cardRef={(el) => {
                  cardRefs.current[arena.id] = el;
                }}
              />
            ))
          )}
        </div>

        {/* Mapa Real Interativo (Leaflet sticky ocupando calc(100vh - 150px)) */}
        <aside
          className={[
            'h-[70vh] min-h-[460px] lg:sticky lg:top-[96px] lg:col-span-5 lg:h-[calc(100vh-150px)]',
            mobileView === 'list' ? 'hidden lg:block' : 'block',
          ].join(' ')}
        >
          <LeafletArenaMap
            arenas={filteredArenas}
            slotsByArenaId={slotsByArenaId}
            hoveredArenaId={hoveredArenaId}
            selectedArenaId={selectedArenaId}
            onSelectArena={handleSelectPin}
            onHoverArena={setHoveredArenaId}
            isVisible={mobileView === 'map'}
          />
        </aside>
      </div>
    </div>
  );
}

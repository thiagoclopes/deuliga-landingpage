import { useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Car,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import type { AmenityType, Arena } from '../../data/types';
import { APP_EASE, APP_FAST, APP_SPRING_SNAPPY } from '../../lib/motion';
import {
  formatCurrency,
  getMinArenaPrice,
  type QuickSlotPreview,
} from './playerUtils';

interface ArenaPhotoCardProps {
  arena: Arena;
  freeSlots: QuickSlotPreview[];
  isFavorite: boolean;
  isHighlighted: boolean;
  onToggleFavorite: (arenaId: string) => void;
  onHoverChange: (arenaId: string | null) => void;
  onSelect: (arenaId: string) => void;
  cardRef?: (el: HTMLElement | null) => void;
}

function AmenityIcon({ amenity }: { amenity: AmenityType }) {
  switch (amenity) {
    case 'Coberta':
      return <ShieldCheck className="h-3.5 w-3.5 text-brand-green/75" />;
    case 'Estacionamento':
      return <Car className="h-3.5 w-3.5 text-brand-green/75" />;
    case 'Iluminação LED':
      return <Lightbulb className="h-3.5 w-3.5 text-brand-green/75" />;
    case 'Churrasqueira':
      return <Flame className="h-3.5 w-3.5 text-brand-green/75" />;
    default:
      return <Sparkles className="h-3.5 w-3.5 text-brand-green/75" />;
  }
}

export function ArenaPhotoCard({
  arena,
  freeSlots,
  isFavorite,
  isHighlighted,
  onToggleFavorite,
  onHoverChange,
  onSelect,
  cardRef,
}: ArenaPhotoCardProps) {
  const navigate = useNavigate();
  const [photoIdx, setPhotoIdx] = useState(0);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<number, boolean>>({});

  const totalPhotos = arena.images.length || 1;
  const currentUrl = arena.images[photoIdx];
  const isBroken = brokenPhotos[photoIdx] || !currentUrl;
  const minPrice = getMinArenaPrice(arena);

  function handlePrevPhoto(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    e.preventDefault();
    setPhotoIdx((prev) => (prev - 1 + totalPhotos) % totalPhotos);
  }

  function handleNextPhoto(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    e.preventDefault();
    setPhotoIdx((prev) => (prev + 1) % totalPhotos);
  }

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: APP_EASE }}
      onMouseEnter={() => onHoverChange(arena.id)}
      onMouseLeave={() => onHoverChange(null)}
      onClick={() => onSelect(arena.id)}
      className={[
        'group flex flex-col gap-4 rounded-[22px] border bg-white p-3.5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 sm:flex-row sm:gap-5 sm:p-4',
        isHighlighted
          ? 'border-brand-orange/60 shadow-[0_16px_36px_-18px_rgba(244,122,32,0.3)] ring-1 ring-brand-orange/25'
          : 'border-brand-green/10 shadow-[0_8px_24px_-16px_rgba(18,59,42,0.14)] hover:border-brand-green/25 hover:shadow-[0_16px_34px_-18px_rgba(18,59,42,0.22)]',
      ].join(' ')}
    >
      {/* Bloco Fotográfico + Mini-carrossel de 3 fotos */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-brand-green sm:aspect-auto sm:h-auto sm:min-h-[208px] sm:w-56 xl:w-64">
        {!isBroken ? (
          <img
            src={currentUrl}
            alt={`${arena.name} — foto ${photoIdx + 1}`}
            loading="lazy"
            onError={() =>
              setBrokenPhotos((prev) => ({ ...prev, [photoIdx]: true }))
            }
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          /* Fallback elegante no estilo oficial DeuLiga */
          <div className="flex h-full w-full flex-col items-center justify-center bg-brand-green p-4 text-center">
            <svg
              viewBox="0 0 120 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-14 w-auto opacity-85"
              aria-hidden="true"
            >
              <rect
                x="10"
                y="12"
                width="100"
                height="56"
                rx="6"
                stroke="#F5F1E8"
                strokeWidth="2.4"
              />
              <line x1="60" y1="12" x2="60" y2="68" stroke="#F5F1E8" strokeWidth="2" />
              <circle cx="60" cy="40" r="11" stroke="#F5F1E8" strokeWidth="2" />
            </svg>
            <span className="mt-2 font-display text-xs font-bold text-brand-cream/85">
              {arena.sports[0]}
            </span>
          </div>
        )}

        {/* Gradiente sutil superior/inferior para leitura de badges e bolinhas */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20"
          aria-hidden="true"
        />

        {/* Badge glassmorphism no canto superior esquerdo */}
        {arena.highlightBadge && (
          <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-brand-cream/90 px-2.5 py-1 text-[11px] font-semibold text-brand-green shadow-xs backdrop-blur-md">
            {arena.highlightBadge}
          </span>
        )}

        {/* Botão de favorito em círculo translúcido no canto superior direito */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={APP_SPRING_SNAPPY}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(arena.id);
          }}
          aria-label={
            isFavorite
              ? `Remover ${arena.name} dos favoritos`
              : `Favoritar ${arena.name}`
          }
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition-colors hover:bg-black/45"
        >
          <Heart
            className={[
              'h-4 w-4',
              isFavorite ? 'fill-brand-orange text-brand-orange' : 'text-white',
            ].join(' ')}
          />
        </motion.button>

        {/* Setas do mini-carrossel (discretas no hover) */}
        {totalPhotos > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-brand-green opacity-100 shadow-sm transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Próxima foto"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-brand-green opacity-100 shadow-sm transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Bolinhas indicadoras */}
            <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
              {arena.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhotoIdx(idx);
                  }}
                  aria-label={`Ver foto ${idx + 1}`}
                  className={[
                    'h-1.5 cursor-pointer rounded-full transition-all',
                    idx === photoIdx
                      ? 'w-4 bg-white'
                      : 'w-1.5 bg-white/60 hover:bg-white/85',
                  ].join(' ')}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Coluna Direita: Hierarquia limpa estilo Airbnb + Playtomic */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          {/* Linha 1: Modalidade discreta + Nota */}
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold uppercase tracking-[0.06em] text-brand-orange">
              {arena.sports.join(' · ')}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-green">
              <Star className="h-3.5 w-3.5 fill-brand-orange text-brand-orange" />
              {arena.rating.toFixed(1).replace('.', ',')}
              <span className="font-normal text-brand-ink/55">
                ({arena.reviewsCount})
              </span>
            </span>
          </div>

          {/* Linha 2: Título */}
          <Link
            to={`/arena/${arena.id}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-1 block truncate font-display text-lg font-bold tracking-[-0.015em] text-brand-green transition-colors hover:text-brand-orange"
          >
            {arena.name}
          </Link>

          {/* Linha 3: Bairro/distância */}
          <p className="mt-1 flex items-center gap-1 text-xs text-brand-ink/70">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-sage" />
            <span className="truncate">
              {arena.neighborhood} · {arena.distanceKm.toFixed(1).replace('.', ',')} km ·{' '}
              {arena.courts.length}{' '}
              {arena.courts.length === 1 ? 'quadra' : 'quadras'}
            </span>
          </p>

          {/* Linha 4: Resumo curto de comodidades com ícones sutis */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-brand-ink/75">
            {arena.amenities.slice(0, 3).map((amenity) => (
              <span key={amenity} className="inline-flex items-center gap-1">
                <AmenityIcon amenity={amenity} />
                {amenity}
              </span>
            ))}
          </div>

          {/* Linha 5: Próximos horários clicáveis */}
          <div className="mt-3.5">
            {freeSlots.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-brand-ink/55">
                  Hoje:
                </span>
                {freeSlots.map((slot) => (
                  <motion.button
                    key={`${slot.courtId}-${slot.timeSlot}`}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={APP_FAST}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(
                        `/arena/${arena.id}?court=${encodeURIComponent(
                          slot.courtId,
                        )}&slot=${encodeURIComponent(slot.timeSlot)}`,
                      );
                    }}
                    className="cursor-pointer rounded-lg border border-brand-green/14 bg-brand-cream/70 px-2.5 py-1 text-xs font-semibold text-brand-green transition-colors hover:border-brand-orange hover:bg-brand-orange hover:text-white"
                  >
                    {slot.timeSlot}
                  </motion.button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-brand-ink/55">
                Lotada hoje — consulte horários de amanhã
              </p>
            )}
          </div>
        </div>

        {/* Rodapé do Card: Preço em destaque + CTA elegante */}
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-brand-green/8 pt-3">
          <div>
            <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-brand-green">
              {formatCurrency(minPrice)}
            </span>
            <span className="text-xs text-brand-ink/60"> / hora</span>
          </div>

          <Link
            to={`/arena/${arena.id}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-green px-3.5 py-2 text-xs font-semibold text-brand-cream transition-colors hover:bg-brand-orange"
          >
            Ver agenda
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

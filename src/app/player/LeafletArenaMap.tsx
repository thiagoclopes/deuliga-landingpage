import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  LocateFixed,
  Minus,
  Plus,
  Star,
  X,
} from 'lucide-react';
import type { Arena } from '../../data/types';
import { APP_FAST, APP_PANEL } from '../../lib/motion';
import {
  formatCurrency,
  getMinArenaPrice,
  type QuickSlotPreview,
} from './playerUtils';

interface LeafletArenaMapProps {
  arenas: Arena[];
  slotsByArenaId: Record<string, QuickSlotPreview[]>;
  hoveredArenaId: string | null;
  selectedArenaId: string | null;
  onSelectArena: (arenaId: string | null) => void;
  onHoverArena: (arenaId: string | null) => void;
  isVisible: boolean;
}

const DEFAULT_CENTER: [number, number] = [-23.568, -46.672];
const DEFAULT_ZOOM = 13;

export function LeafletArenaMap({
  arenas,
  slotsByArenaId,
  hoveredArenaId,
  selectedArenaId,
  onSelectArena,
  onHoverArena,
  isVisible,
}: LeafletArenaMapProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [failedImgIds, setFailedImgIds] = useState<Record<string, boolean>>({});

  // Inicializa instância única do Leaflet com CartoDB Voyager
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19,
      },
    ).addTo(map);

    map.on('click', () => {
      onSelectArena(null);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Revalida tamanho quando o mapa fica visível no mobile
  useEffect(() => {
    if (!isVisible || !mapRef.current) return;
    const timer = window.setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isVisible]);

  // Atualiza marcadores (pílulas de preço estilo Airbnb) sempre que arenas ou destaque mudam
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove marcadores antigos que saíram do filtro
    const validIds = new Set(arenas.map((a) => a.id));
    markersRef.current.forEach((marker, id) => {
      if (!validIds.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    });

    arenas.forEach((arena) => {
      const isHighlighted =
        arena.id === hoveredArenaId || arena.id === selectedArenaId;
      const minPrice = getMinArenaPrice(arena);
      const html = `<button type="button" class="deuliga-price-pill${
        isHighlighted ? ' deuliga-price-pill--active' : ''
      }" aria-label="${arena.name} a partir de ${formatCurrency(minPrice)}">${formatCurrency(
        minPrice,
      )}</button>`;

      const icon = L.divIcon({
        className: 'deuliga-price-marker',
        html,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const existing = markersRef.current.get(arena.id);
      if (existing) {
        existing.setIcon(icon);
        existing.setZIndexOffset(isHighlighted ? 1000 : 100);
      } else {
        const marker = L.marker([arena.coordinates.lat, arena.coordinates.lng], {
          icon,
          zIndexOffset: isHighlighted ? 1000 : 100,
        }).addTo(map);

        marker.on('click', (event) => {
          L.DomEvent.stopPropagation(event);
          onSelectArena(arena.id);
        });
        marker.on('mouseover', () => onHoverArena(arena.id));
        marker.on('mouseout', () => onHoverArena(null));

        markersRef.current.set(arena.id, marker);
      }
    });
  }, [arenas, hoveredArenaId, selectedArenaId, onSelectArena, onHoverArena]);

  // Ajusta enquadramento inicial quando a lista de arenas filtradas muda
  useEffect(() => {
    const map = mapRef.current;
    if (!map || arenas.length === 0) return;

    if (arenas.length === 1) {
      map.setView(
        [arenas[0].coordinates.lat, arenas[0].coordinates.lng],
        14,
        { animate: true },
      );
      return;
    }

    const bounds = L.latLngBounds(
      arenas.map((a) => [a.coordinates.lat, a.coordinates.lng] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
  }, [arenas]);

  function handleZoomIn() {
    mapRef.current?.zoomIn();
  }

  function handleZoomOut() {
    mapRef.current?.zoomOut();
  }

  function handleRecenter() {
    const map = mapRef.current;
    if (!map) return;
    if (arenas.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(
      arenas.map((a) => [a.coordinates.lat, a.coordinates.lng] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
  }

  const selectedArena =
    arenas.find((a) => a.id === selectedArenaId) ?? null;
  const selectedNextSlot = selectedArena
    ? slotsByArenaId[selectedArena.id]?.[0]
    : undefined;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[24px] border border-brand-green/12 bg-[#EAE5D9] shadow-[0_14px_34px_-18px_rgba(18,59,42,0.22)]">
      {/* Container real do Leaflet */}
      <div
        ref={mapElRef}
        className="deuliga-map-container h-full w-full"
        aria-label="Mapa interativo com arenas esportivas"
      />

      {/* Controles customizados no canto superior direito */}
      <div className="absolute right-3.5 top-3.5 z-[400] flex flex-col gap-2">
        <div className="flex flex-col overflow-hidden rounded-xl border border-brand-green/12 bg-white/95 shadow-md backdrop-blur-sm">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={APP_FAST}
            onClick={handleZoomIn}
            aria-label="Aproximar mapa"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-brand-green transition-colors hover:bg-brand-cream"
          >
            <Plus className="h-4 w-4" />
          </motion.button>
          <span className="h-px w-full bg-brand-green/10" />
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={APP_FAST}
            onClick={handleZoomOut}
            aria-label="Afastar mapa"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-brand-green transition-colors hover:bg-brand-cream"
          >
            <Minus className="h-4 w-4" />
          </motion.button>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={APP_FAST}
          onClick={handleRecenter}
          title="Centralizar mapa"
          aria-label="Centralizar mapa"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-brand-green/12 bg-white/95 text-brand-green shadow-md backdrop-blur-sm transition-colors hover:bg-brand-cream hover:text-brand-orange"
        >
          <LocateFixed className="h-4 w-4" />
        </motion.button>
      </div>

      {/* Mini-card flutuante sobre a base do mapa ao clicar em um pin */}
      <AnimatePresence mode="wait">
        {selectedArena && (
          <motion.div
            key={selectedArena.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={APP_PANEL}
            className="absolute inset-x-3.5 bottom-3.5 z-[400] overflow-hidden rounded-2xl border border-brand-green/12 bg-white p-3 shadow-[0_18px_40px_-14px_rgba(18,59,42,0.4)]"
          >
            <button
              type="button"
              onClick={() => onSelectArena(null)}
              aria-label="Fechar resumo no mapa"
              className="absolute right-2.5 top-2.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-brand-cream/90 text-brand-ink/70 hover:bg-brand-cream hover:text-brand-green"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="flex gap-3">
              {/* Thumbnail */}
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-brand-green">
                {!failedImgIds[selectedArena.id] && selectedArena.images[0] ? (
                  <img
                    src={selectedArena.images[0]}
                    alt={selectedArena.name}
                    onError={() =>
                      setFailedImgIds((prev) => ({
                        ...prev,
                        [selectedArena.id]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-brand-green text-xs font-bold text-brand-cream/80">
                    DeuLiga
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 pr-6">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-green">
                    <Star className="h-3.5 w-3.5 fill-brand-orange text-brand-orange" />
                    {selectedArena.rating.toFixed(1).replace('.', ',')}
                  </span>
                  <span className="text-[11px] text-brand-ink/55">
                    ({selectedArena.reviewsCount}) · {selectedArena.sports[0]}
                  </span>
                </div>

                <p className="mt-0.5 truncate font-display text-sm font-bold text-brand-green">
                  {selectedArena.name}
                </p>

                <p className="mt-0.5 truncate text-xs text-brand-ink/65">
                  {selectedArena.neighborhood} ·{' '}
                  {selectedArena.distanceKm.toFixed(1).replace('.', ',')} km
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs font-semibold text-brand-green">
                    {selectedNextSlot ? (
                      <>
                        <Clock className="h-3.5 w-3.5 text-brand-orange" />
                        <span>Hoje {selectedNextSlot.timeSlot}</span>
                      </>
                    ) : (
                      <span>{formatCurrency(getMinArenaPrice(selectedArena))}/h</span>
                    )}
                  </div>

                  <Link
                    to={
                      selectedNextSlot
                        ? `/arena/${selectedArena.id}?court=${encodeURIComponent(
                            selectedNextSlot.courtId,
                          )}&slot=${encodeURIComponent(selectedNextSlot.timeSlot)}`
                        : `/arena/${selectedArena.id}`
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-orange px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-orange-hover"
                  >
                    Reservar
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

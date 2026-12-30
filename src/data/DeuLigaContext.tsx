import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_OWNER_ARENA_ID,
  INITIAL_ARENAS,
  INITIAL_FAVORITE_ARENA_IDS,
  createInitialBlockedSlots,
  createInitialBookings,
} from './mockArenas';
import type {
  AddCourtInput,
  Arena,
  BlockedSlot,
  Booking,
  Court,
  CreateBookingInput,
  UpdateCourtPatch,
} from './types';

const STORAGE_KEY = 'deuliga_demo_state_v2';

interface PersistedState {
  arenas: Arena[];
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  favoriteArenaIds: string[];
  selectedOwnerArenaId: string;
}

function getDefaultState(): PersistedState {
  return {
    arenas: INITIAL_ARENAS,
    bookings: createInitialBookings(),
    blockedSlots: createInitialBlockedSlots(),
    favoriteArenaIds: INITIAL_FAVORITE_ARENA_IDS,
    selectedOwnerArenaId: DEFAULT_OWNER_ARENA_ID,
  };
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return getDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      !Array.isArray(parsed.arenas) ||
      parsed.arenas.length === 0 ||
      !Array.isArray(parsed.arenas[0]?.images) ||
      !parsed.arenas[0]?.coordinates
    ) {
      return getDefaultState();
    }
    return {
      arenas: parsed.arenas,
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
        : createInitialBookings(),
      blockedSlots: Array.isArray(parsed.blockedSlots)
        ? parsed.blockedSlots
        : createInitialBlockedSlots(),
      favoriteArenaIds: Array.isArray(parsed.favoriteArenaIds)
        ? parsed.favoriteArenaIds
        : INITIAL_FAVORITE_ARENA_IDS,
      selectedOwnerArenaId:
        typeof parsed.selectedOwnerArenaId === 'string' &&
        parsed.arenas.some((a) => a.id === parsed.selectedOwnerArenaId)
          ? parsed.selectedOwnerArenaId
          : DEFAULT_OWNER_ARENA_ID,
    };
  } catch {
    return getDefaultState();
  }
}

export interface DeuLigaContextValue {
  arenas: Arena[];
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  favoriteArenaIds: string[];
  selectedOwnerArenaId: string;
  createBooking: (input: CreateBookingInput) => Booking;
  cancelBooking: (bookingId: string) => void;
  toggleBlockSlot: (slot: BlockedSlot) => void;
  toggleFavorite: (arenaId: string) => void;
  addCourt: (arenaId: string, court: AddCourtInput) => Court;
  updateCourtPrice: (arenaId: string, courtId: string, pricePerHour: number) => void;
  updateCourt: (arenaId: string, courtId: string, patch: UpdateCourtPatch) => void;
  setSelectedOwnerArenaId: (arenaId: string) => void;
  resetDemoData: () => void;
}

const DeuLigaContext = createContext<DeuLigaContextValue | null>(null);

function isSameSlot(a: BlockedSlot, b: BlockedSlot): boolean {
  return (
    a.arenaId === b.arenaId &&
    a.courtId === b.courtId &&
    a.date === b.date &&
    a.timeSlot === b.timeSlot
  );
}

export function DeuLigaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora erro caso localStorage esteja indisponível/cheio.
    }
  }, [state]);

  const createBooking = useCallback((input: CreateBookingInput): Booking => {
    const newBooking: Booking = {
      id: `bk-${Date.now().toString(36)}`,
      arenaId: input.arenaId,
      courtId: input.courtId,
      date: input.date,
      timeSlot: input.timeSlot,
      playerName: input.playerName.trim(),
      playerPhone: input.playerPhone.trim(),
      status: 'confirmed',
      price: input.price,
      origin: input.origin ?? 'app',
    };

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      // Garante que o horário não continue bloqueado após reserva confirmada.
      blockedSlots: prev.blockedSlots.filter(
        (slot) =>
          !isSameSlot(slot, {
            arenaId: input.arenaId,
            courtId: input.courtId,
            date: input.date,
            timeSlot: input.timeSlot,
          }),
      ),
    }));

    return newBooking;
  }, []);

  const cancelBooking = useCallback((bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) =>
        booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking,
      ),
    }));
  }, []);

  const toggleBlockSlot = useCallback((slot: BlockedSlot) => {
    setState((prev) => {
      const exists = prev.blockedSlots.some((item) => isSameSlot(item, slot));
      return {
        ...prev,
        blockedSlots: exists
          ? prev.blockedSlots.filter((item) => !isSameSlot(item, slot))
          : [...prev.blockedSlots, slot],
      };
    });
  }, []);

  const toggleFavorite = useCallback((arenaId: string) => {
    setState((prev) => {
      const exists = prev.favoriteArenaIds.includes(arenaId);
      return {
        ...prev,
        favoriteArenaIds: exists
          ? prev.favoriteArenaIds.filter((id) => id !== arenaId)
          : [...prev.favoriteArenaIds, arenaId],
      };
    });
  }, []);

  const addCourt = useCallback((arenaId: string, courtInput: AddCourtInput): Court => {
    const newCourt: Court = {
      ...courtInput,
      id: `court-${Date.now().toString(36)}`,
    };

    setState((prev) => ({
      ...prev,
      arenas: prev.arenas.map((arena) => {
        if (arena.id !== arenaId) return arena;
        const sports = arena.sports.includes(courtInput.sport)
          ? arena.sports
          : [...arena.sports, courtInput.sport];
        return {
          ...arena,
          sports,
          courts: [...arena.courts, newCourt],
        };
      }),
    }));

    return newCourt;
  }, []);

  const updateCourtPrice = useCallback(
    (arenaId: string, courtId: string, pricePerHour: number) => {
      const normalizedPrice = Math.max(0, Math.round(pricePerHour));
      setState((prev) => ({
        ...prev,
        arenas: prev.arenas.map((arena) => {
          if (arena.id !== arenaId) return arena;
          return {
            ...arena,
            courts: arena.courts.map((court) =>
              court.id === courtId
                ? { ...court, pricePerHour: normalizedPrice }
                : court,
            ),
          };
        }),
      }));
    },
    [],
  );

  const updateCourt = useCallback(
    (arenaId: string, courtId: string, patch: UpdateCourtPatch) => {
      setState((prev) => ({
        ...prev,
        arenas: prev.arenas.map((arena) => {
          if (arena.id !== arenaId) return arena;
          const nextCourts = arena.courts.map((court) => {
            if (court.id !== courtId) return court;
            const nextPrice =
              patch.pricePerHour !== undefined
                ? Math.max(0, Math.round(patch.pricePerHour))
                : court.pricePerHour;
            return {
              ...court,
              ...patch,
              pricePerHour: nextPrice,
            };
          });
          const sports = Array.from(new Set(nextCourts.map((c) => c.sport)));
          return {
            ...arena,
            sports,
            courts: nextCourts,
          };
        }),
      }));
    },
    [],
  );

  const setSelectedOwnerArenaId = useCallback((arenaId: string) => {
    setState((prev) => ({
      ...prev,
      selectedOwnerArenaId: arenaId,
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora erro caso localStorage esteja indisponível.
    }
    setState(getDefaultState());
  }, []);

  const value = useMemo<DeuLigaContextValue>(
    () => ({
      arenas: state.arenas,
      bookings: state.bookings,
      blockedSlots: state.blockedSlots,
      favoriteArenaIds: state.favoriteArenaIds,
      selectedOwnerArenaId: state.selectedOwnerArenaId,
      createBooking,
      cancelBooking,
      toggleBlockSlot,
      toggleFavorite,
      addCourt,
      updateCourtPrice,
      updateCourt,
      setSelectedOwnerArenaId,
      resetDemoData,
    }),
    [
      state,
      createBooking,
      cancelBooking,
      toggleBlockSlot,
      toggleFavorite,
      addCourt,
      updateCourtPrice,
      updateCourt,
      setSelectedOwnerArenaId,
      resetDemoData,
    ],
  );

  return (
    <DeuLigaContext.Provider value={value}>{children}</DeuLigaContext.Provider>
  );
}

export function useDeuLiga(): DeuLigaContextValue {
  const ctx = useContext(DeuLigaContext);
  if (!ctx) {
    throw new Error('useDeuLiga deve ser utilizado dentro de <DeuLigaProvider>.');
  }
  return ctx;
}

import type { Arena, BlockedSlot, Booking } from './types';

/** Retorna a data local no formato YYYY-MM-DD com deslocamento opcional em dias. */
export function getIsoDateOffset(daysOffset = 0): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const STANDARD_TIME_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '14:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
] as const;

export const INITIAL_ARENAS: Arena[] = [
  {
    id: 'arena-parque-central',
    name: 'Arena Parque Central',
    neighborhood: 'Pinheiros',
    distanceKm: 1.2,
    rating: 4.9,
    reviewsCount: 142,
    highlightBadge: 'Mais procurada',
    description:
      'Complexo completo no coração da cidade com gramado sintético padrão FIFA, cobertura acústica, iluminação LED profissional e área de convivência com churrasqueira.',
    images: [
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Society', 'Futsal'],
    amenities: ['Coberta', 'Estacionamento', 'Iluminação LED', 'Vestiário', 'Churrasqueira'],
    coordinates: { lat: -23.5642, lng: -46.6825 },
    mapPosition: { x: 48, y: 42 },
    courts: [
      {
        id: 'apc-soc-1',
        name: 'Campo Society 01',
        sport: 'Society',
        surface: 'Grama sintética Pro',
        pricePerHour: 220,
        covered: true,
      },
      {
        id: 'apc-soc-2',
        name: 'Campo Society 02',
        sport: 'Society',
        surface: 'Grama sintética',
        pricePerHour: 185,
        covered: false,
      },
      {
        id: 'apc-fut-1',
        name: 'Quadra Futsal Principal',
        sport: 'Futsal',
        surface: 'Taco flutuante PU',
        pricePerHour: 155,
        covered: true,
      },
    ],
  },
  {
    id: 'arena-bela-vista',
    name: 'Arena Bela Vista',
    neighborhood: 'Bela Vista',
    distanceKm: 0.9,
    rating: 5.0,
    reviewsCount: 98,
    highlightBadge: 'Reserva imediata',
    description:
      'Referência em society e resenha pós-jogo. Quadras niveladas com ótima drenagem, vestiários amplos e estacionamento gratuito na porta.',
    images: [
      'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Society', 'Vôlei'],
    amenities: ['Coberta', 'Estacionamento', 'Iluminação LED', 'Vestiário'],
    coordinates: { lat: -23.5618, lng: -46.6524 },
    mapPosition: { x: 34, y: 60 },
    courts: [
      {
        id: 'abv-soc-1',
        name: 'Society Coberto A',
        sport: 'Society',
        surface: 'Grama sintética 50mm',
        pricePerHour: 190,
        covered: true,
      },
      {
        id: 'abv-vol-1',
        name: 'Quadra Poliesportiva B',
        sport: 'Vôlei',
        surface: 'Piso emborrachado',
        pricePerHour: 135,
        covered: true,
      },
    ],
  },
  {
    id: 'beach-club-sul',
    name: 'Beach Club Sul',
    neighborhood: 'Moema',
    distanceKm: 1.8,
    rating: 4.9,
    reviewsCount: 116,
    highlightBadge: 'Quadra nova',
    description:
      'Clube dedicado aos esportes de areia com areia branca tratada que não esquenta, refletores LED sem ofuscamento e espaço ideal para torneios e confraternizações.',
    images: [
      'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Beach Tennis', 'Vôlei'],
    amenities: ['Estacionamento', 'Iluminação LED', 'Vestiário', 'Churrasqueira'],
    coordinates: { lat: -23.5912, lng: -46.6662 },
    mapPosition: { x: 74, y: 68 },
    courts: [
      {
        id: 'bcs-bt-1',
        name: 'Quadra Areia 01',
        sport: 'Beach Tennis',
        surface: 'Areia fina tratada',
        pricePerHour: 110,
        covered: false,
      },
      {
        id: 'bcs-bt-2',
        name: 'Quadra Areia 02',
        sport: 'Beach Tennis',
        surface: 'Areia fina tratada',
        pricePerHour: 110,
        covered: false,
      },
      {
        id: 'bcs-vol-1',
        name: 'Vôlei de Praia Central',
        sport: 'Vôlei',
        surface: 'Areia peneirada',
        pricePerHour: 95,
        covered: false,
      },
    ],
  },
  {
    id: 'quadra-do-parque',
    name: 'Quadra do Parque',
    neighborhood: 'Vila Madalena',
    distanceKm: 1.4,
    rating: 4.8,
    reviewsCount: 74,
    highlightBadge: 'Reserva imediata',
    description:
      'Espaço acessível e bem localizado para futsal e basquete de rua, com cobertura metálica, piso recém-pintado e arquibancada para a torcida.',
    images: [
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Futsal', 'Basquete'],
    amenities: ['Coberta', 'Iluminação LED', 'Vestiário'],
    coordinates: { lat: -23.5535, lng: -46.6914 },
    mapPosition: { x: 24, y: 31 },
    courts: [
      {
        id: 'qdp-fut-1',
        name: 'Futsal Coberto 01',
        sport: 'Futsal',
        surface: 'Piso poliesportivo',
        pricePerHour: 120,
        covered: true,
      },
      {
        id: 'qdp-bas-1',
        name: 'Meia-Quadra & Oficial',
        sport: 'Basquete',
        surface: 'Madeira tratada',
        pricePerHour: 135,
        covered: true,
      },
    ],
  },
  {
    id: 'centro-esportivo-jardins',
    name: 'Centro Esportivo Jardins',
    neighborhood: 'Jardins',
    distanceKm: 2.5,
    rating: 4.9,
    reviewsCount: 89,
    highlightBadge: 'Mais procurada',
    description:
      'Estrutura pensada para grupos exigentes e treinos regulares. Quadras cobertas de vôlei, futsal e beach tennis com estacionamento interno.',
    images: [
      'https://images.unsplash.com/photo-1592656094267-764a45160876?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1577223625816-7546f13df25d?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Vôlei', 'Beach Tennis', 'Futsal'],
    amenities: ['Coberta', 'Estacionamento', 'Iluminação LED', 'Vestiário', 'Churrasqueira'],
    coordinates: { lat: -23.5688, lng: -46.6645 },
    mapPosition: { x: 67, y: 27 },
    courts: [
      {
        id: 'cej-vol-1',
        name: 'Quadra Vôlei Oficial',
        sport: 'Vôlei',
        surface: 'Piso emborrachado',
        pricePerHour: 165,
        covered: true,
      },
      {
        id: 'cej-bt-1',
        name: 'Areia Coberta VIP',
        sport: 'Beach Tennis',
        surface: 'Areia importada',
        pricePerHour: 240,
        covered: true,
      },
    ],
  },
  {
    id: 'ginasio-street-hoops',
    name: 'Ginásio Street & Hoops',
    neighborhood: 'Itaim Bibi',
    distanceKm: 3.1,
    rating: 4.8,
    reviewsCount: 61,
    highlightBadge: 'Quadra nova',
    description:
      'O ponto de encontro de basquete 5x5 e rachas rápidos de society. Tabelas de acrílico oficiais, placar eletrônico e som ambiente.',
    images: [
      'https://images.unsplash.com/photo-1515523110800-9415d13b84a8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505666287802-931dc83948e9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=900&q=80',
    ],
    sports: ['Basquete', 'Society'],
    amenities: ['Coberta', 'Estacionamento', 'Iluminação LED', 'Vestiário'],
    coordinates: { lat: -23.5844, lng: -46.6788 },
    mapPosition: { x: 82, y: 44 },
    courts: [
      {
        id: 'gsh-bas-1',
        name: 'Quadra Principal 5x5',
        sport: 'Basquete',
        surface: 'Madeira oficial',
        pricePerHour: 175,
        covered: true,
      },
      {
        id: 'gsh-soc-1',
        name: 'Society Express',
        sport: 'Society',
        surface: 'Grama sintética',
        pricePerHour: 150,
        covered: false,
      },
    ],
  },
];

export const DEFAULT_OWNER_ARENA_ID = 'arena-parque-central';

export const INITIAL_FAVORITE_ARENA_IDS: string[] = [
  'arena-parque-central',
  'beach-club-sul',
];

export function createInitialBookings(): Booking[] {
  const today = getIsoDateOffset(0);
  const tomorrow = getIsoDateOffset(1);
  const nextWeek = getIsoDateOffset(3);

  return [
    // Arena Parque Central (hoje: 19:00 e 21:00 ocupados no Society 1, 20:00 no Futsal)
    {
      id: 'bk-1001',
      arenaId: 'arena-parque-central',
      courtId: 'apc-soc-1',
      date: today,
      timeSlot: '19:00',
      playerName: 'Rafael Mendes',
      playerPhone: '(11) 98412-3301',
      status: 'confirmed',
      price: 220,
      origin: 'app',
    },
    {
      id: 'bk-1002',
      arenaId: 'arena-parque-central',
      courtId: 'apc-soc-1',
      date: today,
      timeSlot: '21:00',
      playerName: 'Turma da Firma (Mensalista)',
      playerPhone: '(11) 97220-8814',
      status: 'confirmed',
      price: 220,
      origin: 'manual',
    },
    {
      id: 'bk-1003',
      arenaId: 'arena-parque-central',
      courtId: 'apc-fut-1',
      date: today,
      timeSlot: '20:00',
      playerName: 'Camila Rocha',
      playerPhone: '(11) 99105-4420',
      status: 'confirmed',
      price: 155,
      origin: 'app',
    },
    // Arena Bela Vista (hoje: 18:00 e 19:00 ocupados em ambas → livres: 17:00, 20:00, 22:00)
    {
      id: 'bk-1004',
      arenaId: 'arena-bela-vista',
      courtId: 'abv-soc-1',
      date: tomorrow,
      timeSlot: '20:00',
      playerName: 'Lucas Almeida',
      playerPhone: '(11) 98840-1122',
      status: 'confirmed',
      price: 190,
      origin: 'app',
    },
    {
      id: 'bk-1007',
      arenaId: 'arena-bela-vista',
      courtId: 'abv-soc-1',
      date: today,
      timeSlot: '18:00',
      playerName: 'Grupo Quinta FC',
      playerPhone: '(11) 98211-0094',
      status: 'confirmed',
      price: 190,
      origin: 'manual',
    },
    {
      id: 'bk-1008',
      arenaId: 'arena-bela-vista',
      courtId: 'abv-vol-1',
      date: today,
      timeSlot: '18:00',
      playerName: 'Vôlei Paulista',
      playerPhone: '(11) 98332-4410',
      status: 'confirmed',
      price: 135,
      origin: 'app',
    },
    {
      id: 'bk-1009',
      arenaId: 'arena-bela-vista',
      courtId: 'abv-soc-1',
      date: today,
      timeSlot: '19:00',
      playerName: 'Pedro Henrique',
      playerPhone: '(11) 97654-3210',
      status: 'confirmed',
      price: 190,
      origin: 'app',
    },
    {
      id: 'bk-1010',
      arenaId: 'arena-bela-vista',
      courtId: 'abv-vol-1',
      date: today,
      timeSlot: '19:00',
      playerName: 'Vôlei Misto SP',
      playerPhone: '(11) 98120-5591',
      status: 'confirmed',
      price: 135,
      origin: 'app',
    },
    // Beach Club Sul (hoje: 18:00 e 20:00 ocupados → livres: 17:00, 19:00, 21:00)
    {
      id: 'bk-1005',
      arenaId: 'beach-club-sul',
      courtId: 'bcs-bt-1',
      date: nextWeek,
      timeSlot: '18:00',
      playerName: 'Lucas Almeida',
      playerPhone: '(11) 98840-1122',
      status: 'confirmed',
      price: 110,
      origin: 'app',
    },
    // Centro Esportivo Jardins (hoje: 18:00, 19:00, 20:00 ocupados → livres: 16:00, 17:00, 21:00)
    {
      id: 'bk-1011',
      arenaId: 'centro-esportivo-jardins',
      courtId: 'cej-vol-1',
      date: today,
      timeSlot: '18:00',
      playerName: 'Treino Jardins',
      playerPhone: '(11) 99220-1010',
      status: 'confirmed',
      price: 165,
      origin: 'manual',
    },
    {
      id: 'bk-1012',
      arenaId: 'centro-esportivo-jardins',
      courtId: 'cej-bt-1',
      date: today,
      timeSlot: '18:00',
      playerName: 'Dupla Marina & Bia',
      playerPhone: '(11) 99220-1011',
      status: 'confirmed',
      price: 240,
      origin: 'app',
    },
    {
      id: 'bk-1013',
      arenaId: 'centro-esportivo-jardins',
      courtId: 'cej-vol-1',
      date: today,
      timeSlot: '19:00',
      playerName: 'Liga Amadora',
      playerPhone: '(11) 99220-1012',
      status: 'confirmed',
      price: 165,
      origin: 'app',
    },
    {
      id: 'bk-1014',
      arenaId: 'centro-esportivo-jardins',
      courtId: 'cej-bt-1',
      date: today,
      timeSlot: '19:00',
      playerName: 'André & Caio',
      playerPhone: '(11) 99220-1013',
      status: 'confirmed',
      price: 240,
      origin: 'app',
    },
    // Quadra do Parque (cancelada no histórico do jogador)
    {
      id: 'bk-1006',
      arenaId: 'quadra-do-parque',
      courtId: 'qdp-fut-1',
      date: today,
      timeSlot: '18:00',
      playerName: 'Lucas Almeida',
      playerPhone: '(11) 98840-1122',
      status: 'cancelled',
      price: 120,
      origin: 'app',
    },
  ];
}

export function createInitialBlockedSlots(): BlockedSlot[] {
  const today = getIsoDateOffset(0);
  return [
    {
      arenaId: 'arena-parque-central',
      courtId: 'apc-soc-2',
      date: today,
      timeSlot: '16:00',
      reason: 'Manutenção',
    },
    {
      arenaId: 'arena-parque-central',
      courtId: 'apc-fut-1',
      date: today,
      timeSlot: '14:00',
      reason: 'Evento interno',
    },
    // Varia horários livres de Beach Club Sul (bloqueia 18:00 nas 3 quadras para mostrar 17:00, 19:00, 21:00)
    { arenaId: 'beach-club-sul', courtId: 'bcs-bt-1', date: today, timeSlot: '18:00' },
    { arenaId: 'beach-club-sul', courtId: 'bcs-bt-2', date: today, timeSlot: '18:00' },
    { arenaId: 'beach-club-sul', courtId: 'bcs-vol-1', date: today, timeSlot: '18:00' },
    // Varia horários livres de Ginásio Street & Hoops (bloqueia 19:00 para mostrar 18:00, 20:00, 21:00)
    { arenaId: 'ginasio-street-hoops', courtId: 'gsh-bas-1', date: today, timeSlot: '19:00' },
    { arenaId: 'ginasio-street-hoops', courtId: 'gsh-soc-1', date: today, timeSlot: '19:00' },
    // Varia horários livres de Quadra do Parque (bloqueia 18:00 e 20:00 → 17:00, 19:00, 21:00)
    { arenaId: 'quadra-do-parque', courtId: 'qdp-fut-1', date: today, timeSlot: '18:00' },
    { arenaId: 'quadra-do-parque', courtId: 'qdp-bas-1', date: today, timeSlot: '18:00' },
    { arenaId: 'quadra-do-parque', courtId: 'qdp-fut-1', date: today, timeSlot: '20:00' },
    { arenaId: 'quadra-do-parque', courtId: 'qdp-bas-1', date: today, timeSlot: '20:00' },
  ];
}

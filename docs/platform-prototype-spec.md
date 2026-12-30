# Especificação do Protótipo da Plataforma — DeuLiga

Este documento define a arquitetura de rotas, fluxos funcionais e contrato de dados compartilhado entre a landing page (`/`), a área do **Jogador** e a área do **Dono de Quadra**.

## 1. Estrutura de Pastas
- `src/components/ui/` — Componentes compartilhados (`DeuLigaLogo`, `Button`, `BrandPattern`, badges, inputs, modais).
- `src/lib/motion.ts` — Presets globais de animação (`motion/react`).
- `src/landing/` — Landing page institucional travada (`LandingPage.tsx`, `sections/`, `hero/`).
- `src/data/` — Catálogo mockado de arenas, reservas iniciais e `DeuLigaContext.tsx` persistido em `localStorage`.
- `src/app/layout/` — Shell da plataforma (`AppNavbar.tsx` + seletor rápido `Jogador | Dono de Quadra`).
- `src/app/player/` — Telas do Jogador.
- `src/app/owner/` — Telas do Dono de Quadra.

## 2. Rotas (`BrowserRouter`)
| Rota | Área | Objetivo |
| :--- | :--- | :--- |
| `/` | Landing | Página institucional e captação de interesse (CTAs conectam a `/explorar` e `/painel`). |
| `/explorar` | Jogador | Busca, filtros por esporte/estrutura, lista de arenas e mapa interativo com pins `#F47A20`. |
| `/arena/:id` | Jogador | Detalhes da arena, seleção de quadra, data/horário livre e confirmação instantânea de reserva. |
| `/minhas-reservas` | Jogador | Histórico de reservas confirmadas/canceladas, favoritos e cancelamento rápido. |
| `/painel` | Dono | Visão geral da arena administrada (`selectedOwnerArenaId`): KPIs, ocupação e próximas reservas. |
| `/painel/agenda` | Dono | Grade diária de horários, bloqueio/desbloqueio manual de slots e registro de reservas manuais. |
| `/painel/quadras` | Dono | Listagem das quadras da arena e cadastro de novas quadras (`addCourt`). |

## 3. Fluxos Principais
### Jogador
1. Parte da Landing (`Reservar Agora` / `Quero reservar`) → `/explorar`.
2. Filtra por modalidade/comodidade, favorita arenas (`toggleFavorite`) ou clica em um pin no mapa.
3. Acessa `/arena/:id`, escolhe quadra, data e horário livre (respeitando `bookings` confirmadas e `blockedSlots`) e conclui (`createBooking` com `origin: 'app'`).
4. Gerencia suas reservas em `/minhas-reservas` (pode cancelar via `cancelBooking`).

### Dono de Quadra
1. Parte da Landing (`Sou dono de quadra` / `Cadastrar minha arena`) ou do toggle na `AppNavbar` → `/painel`.
2. Visualiza reservas feitas pelo app **em tempo real** (estado global compartilhado em `localStorage`).
3. Em `/painel/agenda`, bloqueia ou libera horários (`toggleBlockSlot`) e lança reservas manuais (`createBooking` com `origin: 'manual'`).
4. Em `/painel/quadras`, cadastra novas quadras (`addCourt`) que passam a aparecer imediatamente para o Jogador em `/arena/:id`.
5. Pode restaurar os dados originais a qualquer momento pelo botão **"Resetar demo"** (`resetDemoData`).

## 4. Contrato de Dados (`src/data/`)

### `Arena` & `Court`
- **Arena:** `id`, `name`, `neighborhood`, `distanceKm`, `rating`, `reviewsCount`, `description`, `sports` (`Society` | `Futsal` | `Beach Tennis` | `Vôlei` | `Basquete`), `amenities` (`Coberta` | `Estacionamento` | `Iluminação LED` | `Vestiário` | `Churrasqueira`), `mapPosition` (`{ x, y }` em `%`), `courts`.
- **Court:** `id`, `name`, `sport`, `surface`, `pricePerHour`, `covered`.

### `Booking`
- `id`: string
- `arenaId`: string
- `courtId`: string
- `date`: string (`YYYY-MM-DD`)
- `timeSlot`: string (ex.: `'20:00'`)
- `playerName`: string
- `playerPhone`: string
- `status`: `'confirmed' | 'cancelled'`
- `price`: number
- `origin`: `'app' | 'manual'`

### `BlockedSlot`
- `arenaId`: string
- `courtId`: string
- `date`: string (`YYYY-MM-DD`)
- `timeSlot`: string

### Ações do `DeuLigaContext`
- `createBooking(input)` — cria uma nova reserva e retorna o registro criado.
- `cancelBooking(bookingId)` — marca a reserva como `'cancelled'`.
- `toggleBlockSlot(slot)` — alterna o bloqueio manual de um horário.
- `toggleFavorite(arenaId)` — favorita ou desfavorita uma arena.
- `addCourt(arenaId, court)` — adiciona uma nova quadra à arena.
- `updateCourtPrice(arenaId, courtId, pricePerHour)` — atualiza o valor/hora de uma quadra.
- `setSelectedOwnerArenaId(arenaId)` — troca a arena ativa no painel do dono.
- `resetDemoData()` — restaura o estado inicial do protótipo e limpa alterações no `localStorage`.

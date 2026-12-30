# Motion Guidelines — DeuLiga

## 1. Biblioteca, Performance e Acessibilidade
- Usar exclusivamente `motion/react` (pacote `motion`).
- Envolver a aplicação em `<MotionConfig reducedMotion="user">` no `src/App.tsx`.
- Animar apenas propriedades aceleradas por GPU: `transform` (`x`, `y`, `scale`, `rotateX`, `rotateY`), `opacity` e `pathLength` em SVG.
- Entradas por scroll devem usar sempre `viewport={{ once: true, amount: 0.2 }}`.
- Garantir ausência de overflow horizontal no mobile (`390px`) durante qualquer animação.

## 2. Presets Centralizados (`src/lib/motion.ts`)
- `EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const` — entradas limpas e responsivas.
- `SPRING_INTERACTIVE = { type: "spring", stiffness: 140, damping: 20, mass: 0.8 } as const` — tracking de mouse e inclinação 3D.
- `SPRING_SNAPPY = { type: "spring", stiffness: 320, damping: 26 } as const` — botões, tabs (`layoutId`), pins e micro-interações.
- Variantes reutilizáveis obrigatórias:
  - `fadeUp`: `hidden { opacity: 0, y: 24 }` → `visible { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT_EXPO } }`
  - `staggerContainer`: `staggerChildren: 0.08` a `0.12`
  - `scaleIn`: `hidden { opacity: 0, scale: 0.94 }` → `visible { opacity: 1, scale: 1 }`

## 3. Header e Micro-interações Globais
- **Header (`Header.tsx`):** Transição suave para vidro fosco (`bg-[#F5F1E8]/85 backdrop-blur-md shadow-sm border-b border-[#123B2A]/10`) após `scrollY > 20`.
- **Barra de progresso:** Linha de `2px` em `#F47A20` na base do Header controlada por `scaleX` via `useScroll().scrollYProgress`.
- **Botões (`Button.tsx`):** `whileHover={{ y: -2 }}` e `whileTap={{ scale: 0.97 }}` com `SPRING_SNAPPY`; ícones de seta deslizam `+4px` no hover.

## 4. Hero — Quadra/Campo Interativo 3D (`InteractiveCourtHero.tsx`)
### Entrada Coreografada (On Load)
1. Coluna esquerda entra em stagger (`0.08s`): badge → H1 → subtítulo → CTAs → chips de modalidade.
2. Linhas brancas SVG da quadra se desenham automaticamente com `pathLength: 0 → 1` (`duration: 1.1`, `ease: EASE_OUT_EXPO`).
3. Pin laranja central entra com mola (`y: -28 → 0`, `scale: 0.8 → 1`, `SPRING_SNAPPY`) e dispara anel de pulso contínuo suave no centro do campo.
4. Micro-cards superiores ("AGENDA AO VIVO" e "CONFIRMAÇÃO") e card inferior da arena entram logo após em stagger (`0.1s`).

### Reação ao Mouse (Desktop)
- Capturar `onMouseMove` no palco da quadra (`perspective: 1200px`) com `useMotionValue` normalizado (`-0.5` a `0.5`) e suavizado via `useSpring` (`stiffness: 140, damping: 22`).
- **Camada 1 (Base `#123B2A` + Linhas SVG):** `rotateX` (`7deg` a `-7deg`) e `rotateY` (`-9deg` a `9deg`) + spotlight radial sutil (`rgba(244, 122, 32, 0.16)`) seguindo o cursor.
- **Camada 2 (Pins sobre a quadra):** parallax sutil (`x: -8px a 8px`, `y: -6px a 6px`).
- **Camada 3 (Micro-cards flutuantes):** parallax amplificado (`x: -14px a 14px`, `y: -10px a 10px`) para sensação real de profundidade.
- No `onMouseLeave`, retornar suavemente todos os valores para `0`.

### Interatividade e Mobile
- **Chips de modalidade:** Clicáveis com indicador deslizante `layoutId="activeSport"`, trocando o card inferior da quadra via `AnimatePresence mode="wait"`.
- **Fallback Touch (`pointer: coarse`):** Desativar mouse tracking e aplicar flutuação contínua suave (`y: [0, -5, 0]`, `rotateX: [3, -2, 3]`, duração `6s`, loop infinito).

## 5. Demais Seções
- **Como Funciona (`HowItWorks.tsx`):** Cards `01–03` em `fadeUp` com stagger (`0.12s`); linha tracejada de conexão animada em SVG (`pathLength: 0 → 1`); elevação sutil (`y: -4`) no hover.
- **Para Jogadores / Donos (`AudienceBenefits.tsx`):** Toggle com `layoutId="audienceTab"` (`SPRING_SNAPPY`); troca de cards com `AnimatePresence mode="wait"`; indicador pulsante no badge `"SEM ESPERA"` e glow radial sutil no card escuro.
- **Experiência no Celular (`MobileShowcase.tsx`):** Parallax suave no mockup ligado ao scroll (`useScroll` + `useTransform` de `32px` para `-24px`), pins interativos clicáveis com balão `"Livre hoje"` e métricas em stagger com `scaleIn`.
- **Pré-lançamento (`WaitlistCta.tsx`):** Seletor de perfil com `layoutId="waitlistRole"`, confirmação via `AnimatePresence mode="wait"` e ícone de check SVG com `pathLength: 0 → 1`.

## 6. Motion na Plataforma (`src/app/` — UI Funcional)
Dentro das telas do sistema (Jogador e Dono de Quadra), o objetivo do movimento é **orientação espacial e feedback imediato**, nunca espetáculo visual.

### Timings e Presets Exclusivos (`src/lib/motion.ts`)
Não reutilizar `fadeUp` ou `SPRING_INTERACTIVE` da landing dentro de `src/app/`. Usar exclusivamente:
- `APP_EASE = [0.2, 0, 0, 1] as const` (curva padrão de UI responsiva)
- `APP_FAST = { duration: 0.16, ease: APP_EASE } as const` (hover, troca de estado de slot, tooltips, toasts)
- `APP_PANEL = { duration: 0.22, ease: APP_EASE } as const` (modais, drawers, bottom sheets e troca de abas)
- `APP_SPRING_SNAPPY = { type: "spring", stiffness: 450, damping: 34 } as const` (indicadores `layoutId` e feedback tátil)

### O que USAR em `src/app/`
- **`layoutId` com `APP_SPRING_SNAPPY`:** seletores de modalidade, datas, abas (`Lista | Mapa`, `Jogador | Dono`) e item ativo da sidebar.
- **`AnimatePresence` (`APP_PANEL`):** abertura/fechamento de modais, drawers de reserva, popovers da agenda e toast de confirmação ("Convite copiado").
- **Feedback tátil curto:** `whileTap={{ scale: 0.98 }}` em slots de horário e botões de ação.
- **Deslocamentos mínimos:** qualquer entrada de card ou lista filtrada deve usar no máximo `y: 6 → 0` com `duration: 0.18`.
- **Exceção pontual de destaque:** check SVG animado (`pathLength: 0 → 1`, `0.35s`) apenas na confirmação final da reserva.

### O que é PROIBIDO em `src/app/`
- **Zero `whileInView` / scroll reveal:** listas de arenas, grades de horário e KPIs devem aparecer imediatamente ao rolar, sem ficar invisíveis esperando gatilho de viewport.
- **Zero parallax, tilt 3D (`rotateX`/`rotateY`) ou spotlight de mouse.**
- **Zero stagger longo:** se houver stagger em filtros ou KPIs, limitar a `0.025s` por item (nunca ultrapassando `0.15s` no total).
- **Zero loops contínuos em excesso:** manter pulso suave apenas no pin selecionado no mapa (se houver).

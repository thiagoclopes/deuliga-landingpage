# Regras do Projeto — DeuLiga Landing Page

1. **Fonte da verdade:** Antes de criar ou editar qualquer componente visual, consulte `docs/design-system.md`, `docs/motion-guidelines.md` e `docs/landing-copy.md`.
2. **Escopo:** Esta é uma landing page de apresentação e captação de interesse (pré-lançamento / apresentação comercial). Não crie fluxos de autenticação, banco de dados ou checkout real. Interações simuladas (como mini-preview de horários na Hero) são permitidas apenas como demonstração visual.
3. **Fluxo em camadas:** Sempre construa a estrutura responsiva e tipografia da seção primeiro; só depois adicione ou refine animações com `motion/react`.
4. **Identidade visual estrita:**
   - Nunca use azul padrão do Tailwind, roxo genérico ou fundo preto puro (`#000000`).
   - O fundo base da página é `#F5F1E8`. Seções de contraste usam `#123B2A` (versão revertida).
   - O laranja `#F47A20` é reservado para CTAs primários, marcadores de mapa (pins), estrelas de avaliação e destaques pontuais.
5. **Motion centralizado:** Reutilize variantes e curvas de `src/lib/motion.ts`. Nunca espalhe `transition` arbitrárias sem padrão.
6. **Performance e acessibilidade:** Anime apenas `transform` (`x`, `y`, `scale`, `rotateX`, `rotateY`), `opacity` e `pathLength` em SVG. Envolva a aplicação em `<MotionConfig reducedMotion="user">`.

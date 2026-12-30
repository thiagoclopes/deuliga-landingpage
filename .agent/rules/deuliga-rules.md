# Regras do Projeto — DeuLiga

1. **Fonte da verdade:** Antes de criar ou editar qualquer componente visual, consulte `docs/design-system.md`, `docs/motion-guidelines.md`, `docs/landing-copy.md` e `docs/platform-prototype-spec.md`.
2. **Escopo:** Este repositório reúne a landing page institucional e o protótipo navegável da plataforma (lados **Jogador** e **Dono de Quadra**), sem backend real. Todos os dados da plataforma vivem em `src/data/` com persistência local via `localStorage`.
3. **Trava da Landing Page:** Não alterar layout, copy ou animações dentro de `src/landing/`, exceto a conexão dos botões de CTA com as novas rotas (`/explorar` e `/painel`).
4. **Fluxo em camadas:** Sempre construa a estrutura responsiva e tipografia da seção/tela primeiro; só depois adicione ou refine animações com `motion/react`.
5. **Identidade na Plataforma:** Manter estritamente a paleta oficial (`#F5F1E8`, `#123B2A`, `#F47A20`, `#202522`, `#9BAE9D`) e tipografia (`Montserrat` + `Inter`) em todas as telas internas.
   - Nunca use azul padrão do Tailwind, roxo genérico ou fundo preto puro (`#000000`).
   - O fundo base da página é `#F5F1E8`. Seções/áreas de contraste usam `#123B2A` (versão revertida).
   - O laranja `#F47A20` é reservado para CTAs primários, marcadores de mapa (pins), estrelas de avaliação e destaques pontuais.
6. **Motion centralizado:** Reutilize variantes e curvas de `src/lib/motion.ts`. Nunca espalhe `transition` arbitrárias sem padrão.
7. **Separação de Motion:** Em `src/app/`, seguir rigorosamente a Seção 6 de `docs/motion-guidelines.md` (UI rápida e funcional, usando apenas `APP_EASE`, `APP_FAST`, `APP_PANEL` e `APP_SPRING_SNAPPY`, sem `whileInView`, parallax ou 3D).
8. **Performance e acessibilidade:** Anime apenas `transform` (`x`, `y`, `scale`, `rotateX`, `rotateY`), `opacity` e `pathLength` em SVG. Envolva a aplicação em `<MotionConfig reducedMotion="user">`.

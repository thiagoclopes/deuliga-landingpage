# Design System — DeuLiga

## 1. Paleta de Cores
| Token | Hex | Uso Principal |
| :--- | :--- | :--- |
| `brand-green` | `#123B2A` | Cor primária, logo, títulos principais, superfícies escuras (versão revertida) e linhas da quadra |
| `brand-orange` | `#F47A20` | CTA principal ("Reservar Agora"), pin de localização, estrelas e micro-destaques |
| `brand-cream` | `#F5F1E8` | Fundo principal da página, superfícies claras e textos sobre fundo verde escuro |
| `brand-ink` | `#202522` | Textos corridos, parágrafos e ícones neutros de alta legibilidade |
| `brand-sage` | `#9BAE9D` | Bordas sutis, subtítulos secundários, labels desativadas e detalhes de suporte |

### Superfícies Derivadas
- **Card sobre Cream:** `#FFFFFF` com borda `1px solid rgba(18, 59, 42, 0.10)` ou `#EFE9DC` para cards suaves.
- **Hover do CTA Laranja:** `#DF6A14` (leve escurecimento mantendo contraste com texto branco `#FFFFFF`).
- **Padrão Gráfico (Watermark):** Linhas geométricas de campo/quadra e silhueta do pin em `#9BAE9D` com opacidade entre `8%` e `14%` sobre `#F5F1E8` (ou `#F5F1E8` a `6%` sobre `#123B2A`).

## 2. Tipografia
- **Display / Títulos:** `Montserrat` (`font-display`)
  - H1 Hero: `clamp(2.5rem, 5vw, 4.25rem)`, `font-extrabold`, `tracking-[-0.03em]`, `leading-[1.05]`
  - H2 Seções: `clamp(1.875rem, 3.5vw, 3rem)`, `font-bold`, `tracking-[-0.02em]`, `leading-[1.12]`
  - H3 Cards: `1.25rem` a `1.5rem`, `font-bold`
- **Interface / Corpo:** `Inter` (`font-sans`)
  - Corpo padrão: `1rem` a `1.125rem`, `leading-relaxed`, cor `#202522/85`
  - Badges / Eyebrows: `0.75rem` a `0.875rem`, `font-semibold`, `uppercase`, `tracking-[0.08em]`

## 3. Componentes Assinatura
- **Logo SVG (`DeuLigaLogo`):** Ícone da quadra em perspectiva trapezoidal (linhas arredondadas `#123B2A`) + pin laranja `#F47A20` centralizado no topo + traço vertical divisor + wordmark `DeuLiga` em Montserrat ExtraBold. Suportar props `variant="default" | "reversed" | "compact" | "icon"`.
- **Botão Principal:** Fundo `#F47A20`, texto `#FFFFFF` em Inter SemiBold, `rounded-xl` (`12px`), padding generoso (`px-7 py-3.5`), sombra suave `0 10px 25px -8px rgba(244, 122, 32, 0.45)`.
- **Botão Secundário:** Borda `1.5px solid #123B2A`, texto `#123B2A`, fundo transparente com hover suave em `#123B2A/5`.
- **Curva de Transição (Swoosh):** Faixas diagonais/orgânicas duplas em `#123B2A` e `#F47A20` (inspiradas nas aplicações da marca) podem ser usadas de forma sutil como separador entre seções claras e escuras.

## 4. Direção Visual
- Estética **esportiva contemporânea, limpa e acolhedora** (evitar visual "gamer/neon" pesado).
- Espaço em branco generoso em `#F5F1E8` para fazer o verde `#123B2A` e o laranja `#F47A20` saltarem na tela.

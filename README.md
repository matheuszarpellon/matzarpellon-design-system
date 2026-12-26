# MatZarpellon

Design system genérico e tematizável para projetos React: componentes prontos, acessíveis (WCAG 2.2 AA) e com tema claro e escuro, que cada projeto veste com a própria marca.

> Em desenvolvimento (`0.x`). A API pode mudar entre versões minor até a `1.0`.

## Pacotes

| Pacote | O que é |
|---|---|
| [`@matzarpellon/tokens`](packages/tokens) | Design tokens em JSON DTCG, compilados pelo Style Dictionary para CSS (`--mz-*`) e para o `@theme` do Tailwind 4 |
| [`@matzarpellon/ui`](packages/ui) | Componentes React sobre Base UI e Tailwind 4 |
| [`apps/docs`](apps/docs) | Storybook: vitrine, documentação e testes |

## Uso num projeto

```bash
pnpm add @matzarpellon/ui
```

```css
/* CSS principal do projeto */
@import "tailwindcss";
@import "@matzarpellon/ui/styles.css";
```

```tsx
import { Button } from "@matzarpellon/ui";

<Button variant="primary">Save</Button>;
```

Modo escuro: `data-theme="dark"` (ou `"system"`, para seguir o sistema operacional) no `<html>`. Tema do projeto: sobrescreva as variáveis semânticas `--mz-*`.

## Desenvolvimento

Requisitos: Node 22+ e pnpm 10.

```bash
pnpm install
pnpm --filter docs exec playwright install chromium   # uma vez, para os testes
pnpm dev          # Storybook em http://localhost:6006
pnpm build        # compila tokens e ui
pnpm lint
pnpm typecheck
pnpm test         # contraste dos tokens + todas as stories (axe e interações)
pnpm changeset    # registra uma mudança para o changelog
```

## Documentação

- [Decisões de arquitetura (ADRs)](docs/adr/README.md)
- [Glossário](GLOSSARY.md)

## Licença

MIT

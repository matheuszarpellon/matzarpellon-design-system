---
"@matzarpellon/ui": minor
---

Adiciona componentes de estrutura de app ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-app-shell.md)):

- **Sidebar**: menu lateral de navegação, composto (`Root`, `Header`, `Content`, `Group`, `GroupLabel`, `List`, `Item`, `Footer`), com a página atual marcada por `aria-current="page"` e itens que aceitam `render` (por exemplo, o `Link` do Next.js).
- **BottomNav**: barra de navegação no rodapé para telas estreitas, com ícone e rótulo, área de toque de 44px, área segura do aparelho e `position` `fixed` ou `static`.
- **ActionBar**: barra para as ações de um formulário ou tela, com `position` `fixed`, `sticky` ou `static`, alinhamento `end`, `between` ou `stretch` e área segura.
- **MonthStepper**: troca o mês com botões de anterior e próximo e mostra o mês formatado pelo `Intl`. O valor é `{ year, month }`, com o mês de 1 a 12, e aceita `min`, `max`, `locale`, `format` e rótulos próprios.
- **`Select.Trigger`** ganha `variant="pill"`, um gatilho arredondado e compacto para filtros. O padrão não muda.
- **`Progress`** ganha o modo empilhado: `segments` (valor, tom e rótulo de cada parte do mesmo total) e `showLegend`. Cada parte é lida por leitores de tela numa lista, visível ou não. A API de um valor só não muda.

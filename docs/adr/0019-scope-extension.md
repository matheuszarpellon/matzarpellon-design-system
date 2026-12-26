# 0019. Ampliação do escopo: navegação, exibição e Popover

- Status: Aceito, ampliado por [0020](0020-scope-extension-forms-overlays.md)
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md)

## Contexto

A v1 do [ADR 0015](0015-v1-scope.md) está completa. Ao avaliar o catálogo, o autor decidiu adicionar componentes que aparecem cedo em quase todo projeto e que ainda faltavam: um overlay ancorado com conteúdo livre e peças comuns de navegação e exibição.

## Decisão

O catálogo ganha sete componentes, além dos do ADR 0015:

- **Overlay:** Popover (Base UI, seguindo o [padrão de overlay](0017-overlay-pattern.md), na camada `popover`).
- **Exibição:** Avatar (Base UI), Separator (Base UI), Progress (Base UI).
- **Estrutura:** Accordion (Base UI).
- **Navegação:** Breadcrumb e Pagination (HTML puro, sem estado interno).

A lista da v2 do ADR 0015 (Table, DatePicker, Combobox, Sidebar) não muda.

## Consequências

- Os novos componentes seguem as mesmas regras dos outros: só tokens semânticos, stories com axe, testes de teclado e foco nos interativos, textos padrão em inglês que podem ser sobrescritos por prop.
- A Pagination não guarda a página atual: quem usa controla `page` e recebe `onPageChange`, ou gera links com `getHref`.
- Novos componentes fora desta lista e da do ADR 0015 continuam precisando do acordo do autor.

---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Cores de destaque da marca (#60, [ADR 0029](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0029-accent-colors.md)).

- Tokens semânticos `--mz-color-accent-*`, `--mz-color-accent-2-*` e `--mz-color-accent-3-*` (`default`, `hover`, `fg`, `subtle` e `text`, nas utilities `bg-accent`, `text-accent-fg`, `bg-accent-2-subtle`…), com valor claro e escuro que passa WCAG AA. O tema padrão traz violeta, verde-azulado e rosa; os primitivos ganham `violet`, `teal` e `pink`.
- `Button`, `IconButton` e `Link` com `variant="button"`: variantes `accent`, `accent-2` e `accent-3`.
- `Badge`: tons `accent`, `accent-2`, `accent-3` e `primary`, sólido e suave.
- `ToggleGroup`: prop `tone` no `Root` (`primary`, `accent`, `accent-2`, `accent-3` ou `inverse`) para a cor do item pressionado. `inverse` deixa o item escolhido com o fundo na cor do texto e o texto claro. Sem a prop, nada muda. A lista de tons é exportada como `toggleGroupTones`.

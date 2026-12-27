---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`EmptyState`: densidade compacta, alinhamento à esquerda e tokens de componente (#89).

- `EmptyState.Root` ganha as props `density` (`"default"` ou `"compact"`) e `align` (`"center"` ou `"start"`). Os padrões, `"default"` e `"center"`, não mudam nada.
- `--mz-empty-state-radius` (sem valor, `radius-lg`), `--mz-empty-state-border-color` (sem valor, `border-strong`, a borda tracejada), `--mz-empty-state-padding-compact` (sem valor, `calc(var(--mz-spacing-base) * 3)`), `--mz-empty-state-description-color` (sem valor, `fg-muted`), `--mz-empty-state-description-font-size` e `--mz-empty-state-description-line-height` (sem valor, `sm`).

Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.

---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`EmptyState`: densidade compacta, alinhamento à esquerda e tokens de componente (#89).

- `EmptyState.Root` ganha as props `density` (`"default"` ou `"compact"`) e `align` (`"center"` ou `"start"`). Os padrões, `"default"` e `"center"`, não mudam nada.
- `--mz-empty-state-radius` (padrão `radius-lg`), `--mz-empty-state-border-color` (padrão `border-strong`, a borda tracejada), `--mz-empty-state-padding-compact` (padrão `calc(var(--mz-spacing-base) * 3)`), `--mz-empty-state-description-color` (padrão `fg-muted`), `--mz-empty-state-description-font-size` e `--mz-empty-state-description-line-height` (padrão `sm`).

Os valores padrão reproduzem o visual de antes.

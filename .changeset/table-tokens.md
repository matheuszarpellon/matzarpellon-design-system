---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

A `Table` ganha tokens de componente, uma densidade intermediária, alinhamento vertical por prop e linhas esmaecidas (#80). Os valores padrão reproduzem o visual de antes: nada muda enquanto o tema não sobrescreve os tokens.

- Contêiner: `--mz-table-radius` (`var(--mz-radius-md)`), `--mz-table-border-width` (`0px`), `--mz-table-border-color` (`var(--mz-color-border-default)`) e `--mz-table-shadow` (transparente).
- Cabeçalho: `--mz-table-header-bg` (`var(--mz-color-bg-surface)`, no `<thead>`), `--mz-table-header-fg` (`var(--mz-color-fg-muted)`), `--mz-table-header-font-weight` (`var(--mz-font-weight-medium)`), `--mz-table-header-border-width` (`var(--mz-border-width-divider)`) e `--mz-table-header-border-color` (`var(--mz-color-border-default)`).
- Linhas: `--mz-table-divider-color` (`var(--mz-color-border-default)`), `--mz-table-row-selected-bg` (`var(--mz-color-primary-subtle)`) e `--mz-table-row-dimmed-bg` (`var(--mz-color-bg-muted)`).
- `density="comfortable"`, entre `default` e `compact` (`px-3 py-2` nas células, `px-3 py-2.5` no cabeçalho).
- `verticalAlign` (`top`, `middle` ou `bottom`) no `Table.Root` e em cada célula. Sem ele, o cabeçalho continua embaixo e o resto em cima.
- Os tokens que apontam para um token semântico (todos, menos `--mz-table-border-width` e `--mz-table-shadow`, que são declarados com valores neutros) são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e a tabela os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ela.
- `dimmed` no `Table.Row`, para itens vencidos ou inativos, com `data-dimmed` na `<tr>`. A seleção vence o esmaecido.

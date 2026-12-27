---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Alert` e `ErrorSummary`: raio, recuo, espaços, tamanhos e cores por tokens de componente, ícone no título e lista sem marcadores (#88).

- `Alert`: `--mz-alert-radius`, `--mz-alert-padding`, `--mz-alert-gap`, `--mz-alert-font-size`, `--mz-alert-line-height`, `--mz-alert-title-font-family`, `--mz-alert-title-font-size` e `--mz-alert-title-font-weight`, e, para cada tom (`info`, `success`, `warning`, `danger`), `--mz-alert-<tom>-bg` (sem valor, o `subtle` do tom), `--mz-alert-<tom>-border-color` (sem valor, `border-default`) e `--mz-alert-<tom>-title-color` (sem valor, `fg-default`). Um tema pode, por exemplo, deixar o `danger` com fundo branco, borda e título vermelhos.
- `Alert.Root` ganha a prop `iconPlacement`: com `"title"`, o ícone fica na primeira linha, ao lado do `Alert.Title`, e a descrição e as ações vão para baixo, na largura toda. O padrão `"start"` não muda nada.
- `ErrorSummary`: `--mz-error-summary-radius`, `--mz-error-summary-padding-x`, `--mz-error-summary-padding-y`, `--mz-error-summary-gap`, `--mz-error-summary-font-size`, `--mz-error-summary-line-height`, `--mz-error-summary-title-font-size`, `--mz-error-summary-title-line-height`, `--mz-error-summary-title-font-weight`, `--mz-error-summary-title-color` e `--mz-error-summary-link-font-weight`.
- `ErrorSummary.Title` ganha a prop `icon`, e `ErrorSummary.List` a prop `variant` (`"bulleted"`, o padrão, ou `"plain"`, sem marcadores nem recuo, que continua anunciado como lista).
- O papel do `ErrorSummary` continua `group` por padrão; `role="alert"` segue disponível por prop, para o resumo que aparece sem levar o foco.

Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.

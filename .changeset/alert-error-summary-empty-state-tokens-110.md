---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Alert`, `ErrorSummary` e `EmptyState`: novos tokens opcionais de recuo, espaço, cor dos links, fundo e fonte do título (#110).

- `Alert`: `--mz-alert-padding-x` e `--mz-alert-padding-y` (sem valor, seguem o `--mz-alert-padding`, então o tema pode mudar só um eixo) e `--mz-alert-content-gap`, o espaço entre o título, a descrição e as ações (sem valor, `calc(var(--mz-spacing-base) * 1)`, os 4px de antes).
- `ErrorSummary`: `--mz-error-summary-link-color`, a cor dos links de erro (sem valor, `var(--mz-color-danger-text)`). Os marcadores da lista continuam na cor do perigo.
- `EmptyState`: `--mz-empty-state-bg`, o fundo (sem valor, `transparent`: sem fundo, como antes), e `--mz-empty-state-title-font-family`, a fonte do `EmptyState.Title` (sem valor, `inherit`: a fonte de onde ele está, como antes).

São todos opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento. Sem valor, nada muda. O `--mz-empty-state-bg` é o primeiro token de cor cuja reserva é `transparent`, e não um semântico, porque nenhum token semântico quer dizer "sem cor"; o tema que o define aponta para um semântico de fundo em cada modo.

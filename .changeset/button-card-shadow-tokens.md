---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Sombra e estado pressionado do `Button` e do `Card` por tokens de componente (#55).

- `--mz-button-shadow`, `--mz-button-active-shadow` e `--mz-button-active-translate`: sombra em repouso, sombra enquanto é apertado e deslocamento enquanto é apertado do `Button`, do `IconButton` e do `Link` com cara de botão. Um botão desabilitado ou carregando não se mexe.
- `--mz-card-shadow`, `--mz-card-active-shadow` e `--mz-card-active-translate`: sombra do `Card` com contorno e estado pressionado do `Card` usado como link (`render={<a href="…" />}`).

Por padrão os seis não têm efeito (sombra transparente e `0px`), então nada muda no visual. O movimento ao apertar é instantâneo, sem transição.

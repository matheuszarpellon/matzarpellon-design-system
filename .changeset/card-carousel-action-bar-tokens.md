---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Tokens de componente para o `Card`, o `Carousel` e a `ActionBar`, e texto visível no `Carousel.PlayPause` (#83, #84, #85). Os valores padrão reproduzem o visual de antes: nada muda enquanto o tema não os sobrescreve.

- `Card`: prop `size` (`md`, o padrão, ou `lg`), que escolhe os tokens de raio e de sombra. `--mz-card-radius-lg` e `--mz-card-shadow-lg` seguem `--mz-card-radius` e `--mz-card-shadow`, então os dois tamanhos são iguais até o tema definir os do `lg` (por exemplo, um card em destaque mais arredondado). O `Card` usado como link (`render={<a href="…" />}`) e o título dele ganham a cor de hover `--mz-card-link-hover-color`, que por padrão é a cor do texto do card. O `size` não muda o recuo.
- `Carousel`: as setas (`Previous` e `Next`) leem `--mz-carousel-arrow-radius` e `--mz-carousel-arrow-shadow` (o raio e a sombra do botão por padrão), `--mz-carousel-arrow-inset` (8px) e, sem a prop `size`, `--mz-carousel-arrow-size` (40px) e `--mz-carousel-arrow-icon-size` (16px). Os indicadores leem `--mz-carousel-indicator-target-size` (24px), `-width` (8px), `-height` (8px), `-current-width` (20px), `-radius`, `-border-width` (0px), `-border-color`, `-color` e `-current-color`. O `PlayPause` lê `--mz-carousel-play-pause-shadow` e `--mz-carousel-play-pause-active-shadow` (as sombras do botão por padrão).
- `Carousel.PlayPause`: prop `showText` (`true`, ou `"sm"`, `"md"` ou `"lg"` para mostrar o texto só a partir daquele tamanho de tela, com o botão quadrado abaixo dele), com os textos `pauseText` (padrão "Stop") e `playText` (padrão "Start"). O leitor de tela continua lendo `pauseLabel` e `playLabel`. Sem a prop, continua só o ícone.
- `ActionBar`: `--mz-action-bar-border-width` (segue `--mz-border-width-divider`), `--mz-action-bar-background` (segue `--mz-color-bg-surface`), `--mz-action-bar-padding-x` (16px), `--mz-action-bar-padding-y` (12px, somado à área segura embaixo) e `--mz-action-bar-gap` (8px). Um tema engrossa a borda da barra sem engrossar as divisórias das tabelas.
- Tokens: um token de componente pode seguir outro token de componente, e um token de tamanho pode ser escrito a partir de `--mz-spacing-base` (`calc(var(--mz-spacing-base) * 4)`), acompanhando um tema que muda a grade.

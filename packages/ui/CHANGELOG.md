# @matzarpellon/ui

## 0.9.0

### Minor Changes

- 91aa6c6: `Alert`, `ErrorSummary` e `EmptyState`: novos tokens opcionais de recuo, espaço, cor dos links, fundo e fonte do título (#110).
  
  - `Alert`: `--mz-alert-padding-x` e `--mz-alert-padding-y` (sem valor, seguem o `--mz-alert-padding`, então o tema pode mudar só um eixo) e `--mz-alert-content-gap`, o espaço entre o título, a descrição e as ações (sem valor, `calc(var(--mz-spacing-base) * 1)`, os 4px de antes).
  - `ErrorSummary`: `--mz-error-summary-link-color`, a cor dos links de erro (sem valor, `var(--mz-color-danger-text)`). Os marcadores da lista continuam na cor do perigo.
  - `EmptyState`: `--mz-empty-state-bg`, o fundo (sem valor, `transparent`: sem fundo, como antes), e `--mz-empty-state-title-font-family`, a fonte do `EmptyState.Title` (sem valor, `inherit`: a fonte de onde ele está, como antes).
  
  São todos opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento. Sem valor, nada muda. O `--mz-empty-state-bg` é o primeiro token de cor cuja reserva é `transparent`, e não um semântico, porque nenhum token semântico quer dizer "sem cor"; o tema que o define aponta para um semântico de fundo em cada modo.
- 8f4d659: `Badge`: tamanhos por tokens de componente, o tom `surface` e borda por tom (#105).
  
  - Tamanhos: `--mz-badge-<tamanho>-font-size`, `--mz-badge-<tamanho>-line-height` e `--mz-badge-<tamanho>-padding-x` em `xs`, `sm`, `md` e `lg`, `--mz-badge-<tamanho>-height` em `sm`, `md` e `lg` e `--mz-badge-xs-padding-y` no `xs`, que não tem altura fixa. Definidos dentro de um `@media`, fazem os selos crescerem a partir de um ponto de quebra, por exemplo no `md`.
  - Tom `surface`: fundo da superfície (`--mz-color-bg-surface`), texto e borda na tinta (`--mz-color-fg-default`), com borda por padrão (`--mz-border-width-default`) nas três variantes; o `dashed` deixa a borda tracejada. Para selos brancos sobre uma foto ou uma área colorida. A borda muda com `--mz-badge-surface-border-color` e `--mz-badge-surface-border-width`.
  - Borda por tom: `--mz-badge-<tom>-border-color` e `--mz-badge-<tom>-border-width` em cada um dos outros tons, no sólido e no suave, para contornar um tom só (por exemplo o `danger` com borda vermelha). Sem valor, voltam para `--mz-badge-border-color` e `--mz-badge-border-width`. O `dashed` continua com `--mz-badge-dashed-border-width` e a borda na cor do texto do tom.
  
  Todos são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento. Sem valor, os tons e tamanhos que já existiam saem iguais. Uma mudança pequena: o tamanho e a entrelinha do texto passam a ler `--mz-font-size-*` e `--mz-font-line-height-*` no próprio selo, então um tema numa classe de uma área que muda esses semânticos agora chega ao `Badge`.
- 0bfa3fb: `Button`: entrelinha por tamanho, cor do texto no hover como link e distância do sublinhado do `link` (#104).
  
  - Tokens opcionais `--mz-button-line-height-<tamanho>` (`sm`, `md`, `touch`, `lg`, `xl`), com reserva na entrelinha do passo de texto de cada tamanho (`--mz-font-line-height-sm` até o `touch`, `--mz-font-line-height-base` no `lg` e no `xl`). Valem também para o `IconButton` e o `Link` com cara de botão.
  - Token opcional `--mz-button-link-underline-offset` (reserva `2px`, como antes) na variante `link`.
  - Um botão renderizado como link (`render={<a href />}`, e o `Link` com `variant="button"`) mantém no hover a cor do texto da variante, então uma regra da página como `a:hover { color: … }` não o pinta mais. Num `<button>` nada muda. Quem troca a cor do texto pela `className` passa também `[&[href]]:hover:text-…`, que substitui a da variante. A página atual da `Pagination` com `getHref` já faz isso.
  - A documentação do `Button` mostra como cobrir mais alturas que os cinco tamanhos (o `--mz-button-height-<tamanho>` numa classe de uma área) e como trocar a variante numa largura de tela (dois botões com `md:hidden` e `hidden md:inline-flex`).
- a0cb8bb: `Checkbox`: tokens opcionais `--mz-checkbox-size` (lado da caixa, reserva `calc(var(--mz-spacing-base) * 4)`, 16px) e `--mz-checkbox-icon-size` (tamanho da marca, reserva `calc(var(--mz-spacing-base) * 3)`, 12px). Sem tema, a caixa sai como antes; um tema pode, por exemplo, deixá-la com 24px no celular e 26px a partir de uma largura, com a borda de `--mz-border-width-control` por dentro do tamanho.
- 6769498: Correção: `Input`, `NativeSelect`, `Select.Trigger` e `Combobox.Input` sem a prop `size` ficavam sem altura (o `<Input />` saía com uns 23px a 26px), porque o tamanho padrão `md` não chegava às classes de altura e de texto compartilhadas dos controles. Agora, sem `size`, eles têm o tamanho `md`, como diz a documentação: 40px de altura, o texto e o espaçamento do `md`. Quem usava esses controles sem `size` vê o campo mudar de altura e de texto: essa é a correção esperada, e o visual passa a ser o mesmo do `size="md"`. O `Textarea`, o `Checkbox`, o `Radio` e o `Switch` não mudam.
  
  Novos tokens dos campos, que não mudam nada enquanto o tema não os define:
  
  - peso por tipo de campo, opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), lidos com `--mz-control-font-weight` como reserva: `--mz-control-input-font-weight` (`Input`), `--mz-control-date-font-weight` (`Input` de data e hora, com reserva no peso do `Input`), `--mz-control-textarea-font-weight`, `--mz-control-select-font-weight` (`NativeSelect` e gatilho do `Select`; o `pill` continua médio) e `--mz-control-combobox-font-weight`;
  - `--mz-control-placeholder-color`, opcional, com reserva `var(--mz-color-fg-muted)`: cor do placeholder do `Input`, do `Textarea`, do `Combobox` e do gatilho do `Select`;
  - `--mz-control-shadow`, declarado e transparente: sombra da caixa do `Input`, do `Textarea`, do `NativeSelect`, do gatilho do `Select` e do `Combobox`.
  
  O guia de Tema explica como mudar as medidas dos campos a partir de uma largura de tela (o `md:` do Tailwind), no `:root` ou numa classe de um grupo de campos.
- b005824: `Dialog` e `AlertDialog`: duração da animação e tamanho, entrelinha e cor da descrição por token (#108).
  
  - Token opcional `--mz-dialog-motion-duration` (reserva `--mz-motion-duration-normal`, 200ms, como antes) na animação de entrada e saída do painel e do fundo. `0ms` desliga a animação; com `prefers-reduced-motion` ela continua desligada, qualquer que seja o valor.
  - Tokens opcionais `--mz-dialog-description-font-size`, `--mz-dialog-description-line-height` e `--mz-dialog-description-color` (reservas `--mz-font-size-sm`, `--mz-font-line-height-sm` e `--mz-color-fg-muted`, o `text-sm text-fg-muted` de antes) no `Dialog.Description` e no `AlertDialog.Description`.
  - O guia de Tema mostra como mudar os tokens do `Dialog` a partir do `md` numa janela só (uma classe no `Dialog.Content` com a media query) e explica a fração de pixel que uma entrelinha em proporção (`1.1` num título de 28px dá 30,8px) deixa na altura da janela. Sem tema, a altura continua um número inteiro de pixels.
- eaf7a6e: `Progress` ganha os tokens opcionais da espessura de cada tamanho, `--mz-progress-height-sm`, `-md`, `-lg` e `-xl` ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), por exemplo para uma barra de 22px no `xl`. Eles não vêm no `tokens.css`: sem eles, o `Progress` usa a espessura de antes (4px, 8px, 12px e 20px, a partir do `--mz-spacing-base`), lida no próprio elemento. Nada muda sem o tema.
  
  `SortableList` ganha os tokens opcionais do tamanho da alça: `--mz-sortable-list-handle-size-sm`, `-md` e `-touch` (o lado do quadrado: 32px, 40px e 44px) e `--mz-sortable-list-handle-width-slim` (a largura da faixa, 24px), por exemplo para uma alça de 20px, e `--mz-sortable-list-handle-icon-width` e `--mz-sortable-list-handle-icon-height`, a largura e a altura do ícone dentro dela (16px no `sm`, 20px nos outros), para um ícone que não é quadrado. Também opcionais e fora do `tokens.css`: sem eles, a alça usa o tamanho de antes, lido nela mesma. Nada muda sem o tema.
- 9fd6b81: A `Table` e o `ToggleGroup` `chip` ganham tokens opcionais de tamanho do texto, e a `Table`, de recuo das células por `density` (#106). São opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não entram no `tokens.css`, e enquanto o tema não os define vale o mesmo de antes.
  
  - Texto da `Table`: `--mz-table-font-size` (`var(--mz-font-size-sm)`) e `--mz-table-line-height` (`var(--mz-font-line-height-sm)`). A legenda continua em `sm`.
  - Recuo das células da `Table`, para cada `density` (`default`, `comfortable`, `compact`): `--mz-table-cell-padding-x-<density>` (16px, 12px, 12px), `--mz-table-cell-padding-y-<density>` (12px, 8px, 6px, no `Table.Cell`) e `--mz-table-header-cell-padding-y-<density>` (12px, 10px, 6px, no `Table.HeaderCell`). As reservas seguem a grade (`--mz-spacing-base`), como antes.
  - Texto do chip: `--mz-toggle-group-chip-font-size-sm`, `-md` (`var(--mz-font-size-sm)`) e `-lg` (`var(--mz-font-size-base)`). A altura de linha continua a do tamanho semântico.
  - Os tokens do chip são lidos em cada item, então um grupo só pode ter raio, borda ou texto próprios com os tokens no `className` do `ToggleGroup.Root` dele. A story `ChipPerGroupTokens` mostra como.

### Patch Changes

- Updated dependencies [91aa6c6]
- Updated dependencies [8f4d659]
- Updated dependencies [0bfa3fb]
- Updated dependencies [a0cb8bb]
- Updated dependencies [6769498]
- Updated dependencies [b005824]
- Updated dependencies [eaf7a6e]
- Updated dependencies [9fd6b81]
  - @matzarpellon/tokens@0.6.0

## 0.8.0

### Minor Changes

- ca9a3ef: `Alert` e `ErrorSummary`: raio, recuo, espaços, tamanhos e cores por tokens de componente, ícone no título e lista sem marcadores (#88).
  
  - `Alert`: `--mz-alert-radius`, `--mz-alert-padding`, `--mz-alert-gap`, `--mz-alert-font-size`, `--mz-alert-line-height`, `--mz-alert-title-font-family`, `--mz-alert-title-font-size` e `--mz-alert-title-font-weight`, e, para cada tom (`info`, `success`, `warning`, `danger`), `--mz-alert-<tom>-bg` (sem valor, o `subtle` do tom), `--mz-alert-<tom>-border-color` (sem valor, `border-default`) e `--mz-alert-<tom>-title-color` (sem valor, `fg-default`). Um tema pode, por exemplo, deixar o `danger` com fundo branco, borda e título vermelhos.
  - `Alert.Root` ganha a prop `iconPlacement`: com `"title"`, o ícone fica na primeira linha, ao lado do `Alert.Title`, e a descrição e as ações vão para baixo, na largura toda. O padrão `"start"` não muda nada.
  - `ErrorSummary`: `--mz-error-summary-radius`, `--mz-error-summary-padding-x`, `--mz-error-summary-padding-y`, `--mz-error-summary-gap`, `--mz-error-summary-font-size`, `--mz-error-summary-line-height`, `--mz-error-summary-title-font-size`, `--mz-error-summary-title-line-height`, `--mz-error-summary-title-font-weight`, `--mz-error-summary-title-color` e `--mz-error-summary-link-font-weight`.
  - `ErrorSummary.Title` ganha a prop `icon`, e `ErrorSummary.List` a prop `variant` (`"bulleted"`, o padrão, ou `"plain"`, sem marcadores nem recuo, que continua anunciado como lista).
  - O papel do `ErrorSummary` continua `group` por padrão; `role="alert"` segue disponível por prop, para o resumo que aparece sem levar o foco.
  
  Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.
- 2f32c59: Badge: borda e peso por token, caixa alta e tamanho `lg` (#81).
  
  - Tokens de componente novos: `--mz-badge-border-width` (`0px`) e `--mz-badge-border-color` (`var(--mz-color-fg-default)`), a borda do sólido e do suave; `--mz-badge-dashed-border-width` (`var(--mz-border-width-default)`), o tracejado do `dashed`; `--mz-badge-font-weight` (`var(--mz-font-weight-medium)`) e `--mz-badge-xs-font-weight` (`var(--mz-font-weight-semibold)`), o peso do texto.
  - Os que apontam para um token semântico (`--mz-badge-border-color`, `--mz-badge-dashed-border-width`, `--mz-badge-font-weight` e `--mz-badge-xs-font-weight`) são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o `Badge` os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. O `--mz-badge-border-width` (`0px`) é declarado.
  - Prop `uppercase` (padrão `false`): mostra o texto em caixa alta sem mudar o que o leitor de tela lê.
  - Tamanho `lg`: 28px de altura, texto de 16px e ícone de 16px.
  - No `xs`, o padding vertical cede a espessura da borda, então uma borda do tema não muda a altura.
  
  Com os valores padrão, nada muda no visual.
- 7481bf5: `Button`, `IconButton` e `Link` com cara de botão: borda nas variantes cheias, tamanhos e sombra por tamanho pelo tema, a variante `link` e a superfície inversa (#75). Nada muda para quem não sobrescreve os tokens novos.
  
  - **Tokens opcionais** ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm declarados no `tokens.css`, e o botão usa o valor de antes como reserva. Por tamanho (`sm`, `md`, `touch`, `lg`, `xl`): `--mz-button-height-<tamanho>`, `--mz-button-padding-x-<tamanho>`, `--mz-button-font-size-<tamanho>`, `--mz-button-radius-<tamanho>` (cai em `--mz-button-radius`) e `--mz-button-shadow-<tamanho>` (cai em `--mz-button-shadow`). De hover: `--mz-button-secondary-hover-bg`, `--mz-button-ghost-hover-bg`, `--mz-button-primary-outline-hover-bg` e `--mz-button-danger-outline-hover-bg`. E `--mz-button-filled-border-color`, `--mz-button-link-color`, `--mz-button-link-font-weight`, `--mz-button-inverse-border-color` e `--mz-button-inverse-link-color`. O lado do `IconButton` acompanha `--mz-button-height-<tamanho>`.
  - **Tokens declarados**: `--mz-button-filled-border-width` (`0px`, a borda das variantes cheias), `--mz-button-disabled-opacity` (`0.5`), `--mz-button-link-padding-x` (`0px`), `--mz-button-link-hover-decoration-thickness` (`2px`) e `--mz-button-inverse-shadow` (sombra transparente).
  - **Variante `link`**: um botão de texto sublinhado ("Cancelar", "Limpar seleção"), com a altura do tamanho e sem fundo, borda, sombra nem padding.
  - **Prop `surface`** (`"default"` | `"inverse"`, no `Link` é `buttonSurface`): para o botão numa barra escura, com as bordas e o texto do `link` em `--mz-color-fg-inverse` e sem sombra.
  - O `@matzarpellon/tokens` passa a aceitar tokens de componente opcionais (`$extensions["com.matzarpellon"].optional`), que ficam só no `tokens.json`.
- d083803: Tokens de componente para o `Card`, o `Carousel` e a `ActionBar`, e texto visível no `Carousel.PlayPause` (#83, #84, #85). Os valores padrão reproduzem o visual de antes: nada muda enquanto o tema não os sobrescreve.
  
  - `Card`: prop `size` (`md`, o padrão, ou `lg`), que escolhe os tokens de raio e de sombra. `--mz-card-radius-lg` e `--mz-card-shadow-lg` são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): sem valor, o card `lg` usa `--mz-card-radius` e `--mz-card-shadow`, então os dois tamanhos são iguais até o tema definir os do `lg` (por exemplo, um card em destaque mais arredondado). O `Card` usado como link (`render={<a href="…" />}`) e o título dele ganham a cor de hover `--mz-card-link-hover-color`, opcional, que sem valor é a cor do texto do card. O `size` não muda o recuo.
  - `Carousel`: as setas (`Previous` e `Next`) leem os opcionais `--mz-carousel-arrow-radius` e `--mz-carousel-arrow-shadow` (sem valor, o raio e a sombra do botão do mesmo tamanho), `--mz-carousel-arrow-inset` (8px) e, sem a prop `size`, `--mz-carousel-arrow-size` (40px) e `--mz-carousel-arrow-icon-size` (16px). Os indicadores leem `--mz-carousel-indicator-target-size` (24px), `-width` (8px), `-height` (8px), `-current-width` (20px), `-radius`, `-border-width` (0px), `-border-color`, `-color` e `-current-color`. Todos os tokens das setas e dos indicadores são opcionais, menos o `-border-width`, que é declarado com `0px`. O `PlayPause` lê os opcionais `--mz-carousel-play-pause-shadow` e `--mz-carousel-play-pause-active-shadow` (sem valor, as sombras do botão do mesmo tamanho). Como os opcionais são lidos no próprio componente, um tema que muda o card ou o botão numa classe de uma área chega também a eles.
  - `Carousel.PlayPause`: prop `showText` (`true`, ou `"sm"`, `"md"` ou `"lg"` para mostrar o texto só a partir daquele tamanho de tela, com o botão quadrado abaixo dele, do lado de `--mz-button-height-<tamanho>`, como o `IconButton`), com os textos `pauseText` (padrão "Stop") e `playText` (padrão "Start"). O leitor de tela continua lendo `pauseLabel` e `playLabel`. Sem a prop, continua só o ícone.
  - `ActionBar`: os opcionais `--mz-action-bar-border-width` (sem valor, `--mz-border-width-divider`), `--mz-action-bar-background` (sem valor, `--mz-color-bg-surface`), `--mz-action-bar-padding-x` (16px), `--mz-action-bar-padding-y` (12px, somado à área segura embaixo) e `--mz-action-bar-gap` (8px). Um tema engrossa a borda da barra sem engrossar as divisórias das tabelas.
  - Os tokens novos que apontam para um token semântico (uma cor, uma espessura, um raio, ou um múltiplo de `--mz-spacing-base` como `calc(var(--mz-spacing-base) * 4)`) são opcionais: não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento. Assim, um tema aplicado numa classe de uma área, que muda o semântico (por exemplo `--mz-border-width-divider` ou a grade), continua chegando ao componente. No `tokens.json`, eles aparecem com o valor resolvido.
- c86cc2a: Os campos ganham tokens de componente para o tema mudar a forma deles sem `className` (`Input`, `Textarea`, `NativeSelect`, o gatilho do `Select` e o `Combobox`). Os padrões reproduzem o visual de antes:
  
  - `--mz-control-radius` (`var(--mz-radius-md)`);
  - `--mz-control-height-sm`, `-md` e `-lg` (`calc(var(--mz-spacing-base) * 8)`, `* 10` e `* 12`, como `h-8`, `h-10` e `h-12`);
  - `--mz-control-padding-x-sm`, `-md` e `-lg` (`* 2.5`, `* 3` e `* 4`, como `px-2.5`, `px-3` e `px-4`);
  - `--mz-control-font-size-sm`, `-md` e `-lg` (`var(--mz-font-size-sm)`, `var(--mz-font-size-sm)` e `var(--mz-font-size-base)`), com a altura de linha do degrau de texto;
  - `--mz-control-font-weight` (`inherit`: o valor continua com o peso do texto em volta);
  - `--mz-control-adornment-color` (`var(--mz-color-fg-muted)`), a cor dos adornos do `Input` e do `Combobox` e da seta do `Select` e do `NativeSelect`.
  
  Novidades opcionais:
  
  - `Input` com `adornmentVariant="cell"`: o adorno vira uma célula na borda da caixa, com fundo `--mz-control-adornment-cell-bg` (`var(--mz-color-bg-muted)`), peso `--mz-control-adornment-cell-font-weight` (`var(--mz-font-weight-medium)`) e uma borda da espessura e da cor da caixa separando-o do valor. O padrão continua `inline`.
  - `Input` com `clearable`: um botão no fim da caixa esvazia o valor (útil nas datas opcionais, que o seletor do iPhone não deixa apagar). Ele só aparece com valor, fora de desabilitado e só leitura, chama `onValueChange` com `""` e devolve o foco ao campo. O texto vem de `clearLabel` (padrão "Clear").
  - `NativeSelect` com `nativeArrow`: o navegador desenha a própria seta, em vez do ícone.
  
  Todos esses tokens, menos o `--mz-control-font-weight`, apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e os campos os leem com o valor de antes como reserva, resolvida no próprio elemento. Assim, um tema numa classe de uma área que muda a grade, o raio `md`, o degrau de texto ou a cor `fg-muted` continua chegando aos campos. O `--mz-control-font-weight` (`inherit`) continua declarado.
- 615bc75: O `Dialog` e o `AlertDialog` ganham tokens de componente para recuo, espaço, sombra, largura e título, um painel sem padding, um rodapé empilhado e uma `Action` que não fecha sozinha (#79). Os valores padrão reproduzem o visual e o comportamento de antes: nada muda enquanto o tema não sobrescreve os tokens.
  
  - Recuo e espaço: os opcionais `--mz-dialog-padding-x` e `--mz-dialog-padding-y` (`calc(var(--mz-spacing-base) * 6)`, 24px) e `--mz-dialog-gap` (`calc(var(--mz-spacing-base) * 4)`, 16px). A gaveta (`mobile="sheet"`) tem `--mz-dialog-sheet-padding-top` e `--mz-dialog-sheet-padding-bottom` (24px, mais a área segura embaixo).
  - Sombra: `--mz-dialog-shadow`, opcional (sem valor, `var(--mz-shadow-lg)`).
  - Raio da gaveta: `--mz-dialog-sheet-radius`, opcional ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), sem valor no `tokens.css`. Arredonda os cantos de cima da gaveta só abaixo do `breakpoint`; sem valor, a gaveta continua com `--mz-dialog-radius`.
  - Largura: `--mz-dialog-max-width-sm` (24rem), `--mz-dialog-max-width-md` (32rem) e `--mz-dialog-max-width-lg` (42rem), lidos pelos `size` do `Dialog` e do `AlertDialog`.
  - Título: os opcionais `--mz-dialog-title-font-size` (sem valor, `var(--mz-font-size-lg)`) e `--mz-dialog-title-line-height` (sem valor, `var(--mz-font-line-height-lg)`).
  - Os tokens de recuo, espaço, sombra e título apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o `Dialog` e o `AlertDialog` os leem com o valor de antes como reserva, resolvida no próprio painel. Assim, um tema numa classe de uma área que muda a grade, a sombra `lg` ou o degrau de texto `lg` continua chegando à janela. As larguras, com valores em `rem`, são declaradas.
  - `padding="none"` no `Dialog.Content`: tira o padding, o espaço entre as partes e as áreas seguras, para o conteúdo encostar nas bordas (uma faixa colorida no topo de uma janela de tela cheia, por exemplo).
  - `layout="stacked"` no `Dialog.Footer` e no `AlertDialog.Footer`: botões um embaixo do outro, em largura cheia, na ordem em que foram escritos. O padrão continua `inline`.
  - `closeOnClick={false}` no `AlertDialog.Action`: roda o `onClick` e não fecha, para a ação que espera uma requisição e mostra o erro. O padrão continua fechando.
  - O `initialFocus` do `AlertDialog.Content` documenta o `true`, que leva o foco ao primeiro elemento focável em vez do Cancelar. O padrão continua o Cancelar.
- b86d0df: `EmptyState`: densidade compacta, alinhamento à esquerda e tokens de componente (#89).
  
  - `EmptyState.Root` ganha as props `density` (`"default"` ou `"compact"`) e `align` (`"center"` ou `"start"`). Os padrões, `"default"` e `"center"`, não mudam nada.
  - `--mz-empty-state-radius` (sem valor, `radius-lg`), `--mz-empty-state-border-color` (sem valor, `border-strong`, a borda tracejada), `--mz-empty-state-padding-compact` (sem valor, `calc(var(--mz-spacing-base) * 3)`), `--mz-empty-state-description-color` (sem valor, `fg-muted`), `--mz-empty-state-description-font-size` e `--mz-empty-state-description-line-height` (sem valor, `sm`).
  
  Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.
- 320fa31: `Field`: tamanho, entrelinha e peso do rótulo, da descrição e do erro por tokens de componente, e ícone opcional no erro (#78).
  
  - `--mz-field-label-font-size`, `--mz-field-label-line-height` e `--mz-field-label-font-weight` (sem valor, `sm` e `medium`), e os mesmos três para `description` e `error` (sem valor, `sm` e `regular`).
  - `--mz-field-gap` (sem valor, `calc(var(--mz-spacing-base) * 1.5)`, o `gap-1.5` de antes): o espaço entre as partes do `Field`.
  - `--mz-field-label-description-gap` (sem valor, o mesmo): o espaço entre o rótulo e uma descrição logo depois dele. Com `0px`, a descrição fica colada no rótulo.
  - `Field.Error` ganha a prop `icon`: um ícone antes da mensagem, escondido do leitor de tela. Sem a prop, nada muda.
  
  Todos esses tokens apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o componente os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ele. Sem valor, nada muda: reproduzem o visual de antes.
- 2a0fd97: `FileInput` ganha a variante `variant="dropzone"`: um bloco na largura toda, com borda tracejada e o ícone (`startIcon`), o texto e a nova dica (`hint`) em coluna, que também aceita arquivos soltos (o input nativo cobre o bloco). Enquanto arquivos são arrastados por cima, o bloco fica com `data-dragging` e a borda contínua na cor do foco. O texto padrão é "Choose a file or drop it here" ("Choose files or drop them here" com `multiple`), trocável por `children`, e a dica entra na descrição do input.
  
  O visual da área de soltar vem de tokens de componente novos: `--mz-file-input-dropzone-radius` (`var(--mz-radius-lg)`), `-border-width` (`var(--mz-border-width-control)`), `-border-color` (`var(--mz-color-border-strong)`), `-bg` (`var(--mz-color-bg-surface)`), `-shadow` (transparente), `-min-height` (`7rem`), `-font-size` (`var(--mz-font-size-base)`), `-font-weight` (`var(--mz-font-weight-medium)`) e `-icon-size` (`2rem`). Os que apontam para um token semântico (raio, espessura e cor da borda, fundo, tamanho e peso do texto) são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e a área de soltar os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ela. A sombra, a altura mínima e o tamanho do ícone, com valores neutros, são declarados. O gatilho com cara de botão não muda.
- 5974c99: `Progress` ganha:
  
  - os tamanhos `lg` (12px) e `xl` (20px), além de `sm` e `md`;
  - a prop `tone` na barra de valor único, com os mesmos tons dos segmentos empilhados (padrão `primary`, como antes);
  - a prop `indeterminateStyle`: `pulse` (padrão, a barra cheia pulsando, como antes) ou `empty`, a trilha vazia e parada enquanto o total é desconhecido;
  - tokens de componente para a trilha e o indicador: `--mz-progress-track-color` (`var(--mz-color-bg-muted)`), `--mz-progress-border-color` (`var(--mz-color-border-strong)`), `--mz-progress-track-border-width` (`0px`), `--mz-progress-indicator-border-width` (`0px`, a linha no fim do indicador) e `--mz-progress-indicator-radius` (`var(--mz-radius-full)`).
  
  A cor da trilha, a cor da borda e o raio do indicador apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o `Progress` os lê com o valor de antes como reserva, resolvida no próprio elemento. As espessuras (`0px`) são declaradas.
  
  Com os valores padrão nada muda. No valor mínimo, o indicador (que já tinha largura zero) fica escondido, para uma linha de fim do tema não aparecer numa barra vazia.
- c86cc2a: `Radio.Group` ganha a variante `variant="pill"`: cada opção é uma pílula arredondada, sem a bolinha do rádio, numa linha que quebra, para escolhas curtas como uma cor com amostra. A bolinha continua sendo o rádio focável, escondida, então o teclado e o leitor de tela funcionam como nas outras variantes, e o anel de foco contorna a pílula inteira. A escolhida fica preenchida com os tokens novos `--mz-radio-pill-checked-bg` (`var(--mz-color-primary-default)`), que pinta o fundo e a borda, e `--mz-radio-pill-checked-fg` (`var(--mz-color-primary-fg)`), o texto. Os dois são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): sem valor, a pílula lê os semânticos do primário no próprio elemento, então um tema numa classe de uma área que muda o primário também a pinta.
- 595c66e: `SortableList`: alça decorativa, arraste pelo item inteiro e botões de mover, espaço e opacidade por token (#90).
  
  - `SortableList.Handle` ganha `decorative`: um `<span>` com `aria-hidden`, fora do Tab e sem fundo no hover, que só arrasta com o mouse e com o dedo. Use em itens com `SortableList.MoveButtons`, que continuam sendo o caminho do teclado e do leitor de tela. E ganha `size="slim"`, uma faixa de 24px de largura com a altura da linha do item.
  - `SortableList.Root` ganha `dragFrom` (`"handle"` por padrão ou `"item"`): com `"item"`, o item inteiro arrasta, o mouse depois de andar alguns pixels e o dedo depois de segurar por `touchDelay`. Botões, links e campos de dentro do item continuam com o próprio comportamento.
  - `SortableList.MoveButtons` ganha `stretch`: os dois botões viram itens da linha flex em volta, com `flex-1`, e dividem a largura com o que mais estiver nela (por exemplo uma lixeira).
  - Tokens novos no `@matzarpellon/tokens`: `--mz-sortable-list-dragging-opacity` (`0.6`) e `--mz-sortable-list-move-button-disabled-opacity` (`0.5`).
  - Tokens opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), sem valor no `tokens.css` e listados no `tokens.json` com o valor da reserva, lidos com o valor de antes quando não estão definidos: `--mz-sortable-list-list-gap` e `--mz-sortable-list-grid-gap` (o `gap-2` e o `gap-3`), `--mz-sortable-list-handle-color` (`--mz-color-fg-muted`), `--mz-sortable-list-move-button-radius`, `-shadow`, `-active-shadow` e `-active-translate` (os tokens do `Button`) e `--mz-sortable-list-move-button-border-width` (`--mz-border-width-control`, só nas variantes com contorno). Assim os botões de mover continuam seguindo os tokens do `Button` até num tema aplicado só numa área da página.
  
  Nada muda no visual nem no comportamento enquanto o tema não define os tokens e as props novas não são usadas.
- 16d3097: A `Table` ganha tokens de componente, uma densidade intermediária, alinhamento vertical por prop e linhas esmaecidas (#80). Os valores padrão reproduzem o visual de antes: nada muda enquanto o tema não sobrescreve os tokens.
  
  - Contêiner: `--mz-table-radius` (`var(--mz-radius-md)`), `--mz-table-border-width` (`0px`), `--mz-table-border-color` (`var(--mz-color-border-default)`) e `--mz-table-shadow` (transparente).
  - Cabeçalho: `--mz-table-header-bg` (`var(--mz-color-bg-surface)`, no `<thead>`), `--mz-table-header-fg` (`var(--mz-color-fg-muted)`), `--mz-table-header-font-weight` (`var(--mz-font-weight-medium)`), `--mz-table-header-border-width` (`var(--mz-border-width-divider)`) e `--mz-table-header-border-color` (`var(--mz-color-border-default)`).
  - Linhas: `--mz-table-divider-color` (`var(--mz-color-border-default)`), `--mz-table-row-selected-bg` (`var(--mz-color-primary-subtle)`) e `--mz-table-row-dimmed-bg` (`var(--mz-color-bg-muted)`).
  - `density="comfortable"`, entre `default` e `compact` (`px-3 py-2` nas células, `px-3 py-2.5` no cabeçalho).
  - `verticalAlign` (`top`, `middle` ou `bottom`) no `Table.Root` e em cada célula. Sem ele, o cabeçalho continua embaixo e o resto em cima.
  - Os tokens que apontam para um token semântico (todos, menos `--mz-table-border-width` e `--mz-table-shadow`, que são declarados com valores neutros) são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e a tabela os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ela.
  - `dimmed` no `Table.Row`, para itens vencidos ou inativos, com `data-dimmed` na `<tr>`. A seleção vence o esmaecido.
- fe11321: ToggleGroup `chip`: raio, altura, peso e borda por token, e largura mínima por prop (#82).
  
  - Tokens de componente novos: `--mz-toggle-group-chip-radius` (`var(--mz-radius-full)`), `--mz-toggle-group-chip-min-height` (`0px`, a altura continua a do tamanho), `--mz-toggle-group-chip-font-weight` (`var(--mz-font-weight-medium)`) e `--mz-toggle-group-chip-border-color` (`var(--mz-color-border-strong)`, a borda do chip que não está apertado).
  - O raio, o peso e a cor da borda apontam para um token semântico, então são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e o chip os lê com o valor de antes como reserva, resolvida no próprio elemento. O `--mz-toggle-group-chip-min-height` (`0px`) é declarado.
  - Prop `itemMinWidth` no `ToggleGroup.Root`: largura mínima de todos os itens, em qualquer variante (por exemplo `"3.25rem"`). O `style` de cada item continua vencendo.
  
  Com os valores padrão, nada muda no visual.

### Patch Changes

- c86cc2a: O anel de foco do `Input` de data e hora (`type="date"`, `time`, `datetime-local`, `month` e `week`) e do `Radio.Group` com `variant="card"` passa a ler `--mz-focus-ring-width` e `--mz-focus-ring-offset`, como os outros controles. Antes ele ficava fixo em 2px a 2px e não acompanhava um tema de anel mais grosso. Quem não sobrescreve os tokens não vê diferença (o padrão continua 2px a 2px).
- Updated dependencies [ca9a3ef]
- Updated dependencies [2f32c59]
- Updated dependencies [7481bf5]
- Updated dependencies [d083803]
- Updated dependencies [c86cc2a]
- Updated dependencies [615bc75]
- Updated dependencies [b86d0df]
- Updated dependencies [320fa31]
- Updated dependencies [2a0fd97]
- Updated dependencies [5974c99]
- Updated dependencies [c86cc2a]
- Updated dependencies [595c66e]
- Updated dependencies [16d3097]
- Updated dependencies [fe11321]
  - @matzarpellon/tokens@0.5.0

## 0.7.0

### Minor Changes

- b750396: Cores de destaque da marca (#60, [ADR 0029](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0029-accent-colors.md)).
  
  - Tokens semânticos `--mz-color-accent-*`, `--mz-color-accent-2-*` e `--mz-color-accent-3-*` (`default`, `hover`, `fg`, `subtle` e `text`, nas utilities `bg-accent`, `text-accent-fg`, `bg-accent-2-subtle`…), com valor claro e escuro que passa WCAG AA. O tema padrão traz violeta, verde-azulado e rosa; os primitivos ganham `violet`, `teal` e `pink`.
  - `Button`, `IconButton` e `Link` com `variant="button"`: variantes `accent`, `accent-2` e `accent-3`.
  - `Badge`: tons `accent`, `accent-2`, `accent-3` e `primary`, sólido e suave.
  - `ToggleGroup`: prop `tone` no `Root` (`primary`, `accent`, `accent-2`, `accent-3` ou `inverse`) para a cor do item pressionado. `inverse` deixa o item escolhido com o fundo na cor do texto e o texto claro. Sem a prop, nada muda. A lista de tons é exportada como `toggleGroupTones`.
- 47de26e: `Badge`: variante `dashed` e prop `truncate` (#61).
  
  - `variant="dashed"`: o fundo suave do `subtle` com contorno tracejado na cor do texto, para diferenciar um selo (por exemplo "Sem foto" ou "Oculto") de um cheio sem depender só da cor. Mantém a altura das outras variantes em todos os tamanhos.
  - `truncate`: mantém o selo numa linha e termina o texto em reticências quando ele não cabe no contêiner (por exemplo, um selo longo sobre uma foto). O texto inteiro continua no DOM, então o leitor de tela lê tudo.
- 64abd45: Adiciona os tokens de espessura de borda `--mz-border-width-default` (contorno de superfícies: Card, Dialog, AlertDialog, Drawer, Popover, listas do Select, Combobox e DropdownMenu, Alert, Toast), `--mz-border-width-divider` (linhas da Table, do Accordion e das Tabs, Separator, bordas da Sidebar, BottomNav e ActionBar) e `--mz-border-width-control` (Input, Textarea, Select, Combobox, NativeSelect, FileInput, Checkbox, Radio, Switch, Button com borda e ToggleGroup), todos com 1px. Todo componente com borda passa a ler um deles, então um tema engrossa as bordas sem `className` em cada uso. O botão do Switch acompanha a espessura da borda e continua dentro da trilha. Nada muda visualmente enquanto o tema não os sobrescreve.
- 97c3f2f: Sombra e estado pressionado do `Button` e do `Card` por tokens de componente (#55).
  
  - `--mz-button-shadow`, `--mz-button-active-shadow` e `--mz-button-active-translate`: sombra em repouso, sombra enquanto é apertado e deslocamento enquanto é apertado do `Button`, do `IconButton` e do `Link` com cara de botão. Um botão desabilitado ou carregando não se mexe.
  - `--mz-card-shadow`, `--mz-card-active-shadow` e `--mz-card-active-translate`: sombra do `Card` com contorno e estado pressionado do `Card` usado como link (`render={<a href="…" />}`).
  
  Por padrão os seis não têm efeito (sombra transparente e `0px`), então nada muda no visual. O movimento ao apertar é instantâneo, sem transição.
- 47d9939: `Dialog.Content` ganha as props `mobile` e `breakpoint`. Com `mobile="sheet"`, o Dialog vira uma gaveta inferior abaixo do `breakpoint` (presa ao rodapé, na largura toda, sobe da borda de baixo e respeita a área segura do aparelho); com `mobile="fullscreen"`, ocupa a tela inteira. Acima do `breakpoint` (`sm`, `md` ou `lg`; padrão `sm`) continua a janela central. Só o CSS muda: o conteúdo, o foco preso, o Esc e o fundo são os mesmos, sem trocar entre `Drawer` e `Dialog`. O padrão `mobile="dialog"` não muda nada para quem já usa o Dialog. Novos tipos exportados: `DialogMobileLayout` e `DialogBreakpoint`.
- 5743745: Adiciona o `EmptyState`, o bloco que ocupa o lugar de um conteúdo que não existe (uma lista sem itens, uma busca sem resultado). É composto: `EmptyState.Root` (com a variante `dashed`, de borda tracejada), `EmptyState.Media` (ícone num círculo ou ilustração, escondido do leitor de tela por padrão), `EmptyState.Title`, `EmptyState.Description` e `EmptyState.Actions`. Todas as partes são opcionais e aceitam `render` e `className`.
- 848807f: Adiciona o `ErrorSummary`, o resumo dos erros de um formulário mostrado no topo depois de um envio que falhou. É composto: `ErrorSummary.Root`, `ErrorSummary.Title` (com o texto padrão "There is a problem"), `ErrorSummary.Description`, `ErrorSummary.List` e `ErrorSummary.Item`. Ao aparecer, o resumo recebe o foco e o leitor de tela lê o título (`focusOnMount`, ligado por padrão); para mover o foco de novo a cada envio, remonte-o com uma `key` nova. Cada `ErrorSummary.Item` recebe o `id` do controle (`targetId`) e, ao ser clicado, mostra o rótulo e põe o foco no campo, sem mudar a URL. Funciona com os controles dentro de um `Field`.
- aeb6bca: Adiciona `--mz-focus-ring-width` e `--mz-focus-ring-offset` (2px cada), lidos pelo anel de foco de todos os componentes focáveis. Um tema com bordas mais grossas pode engrossar e afastar o anel para ele continuar visível. Nada muda visualmente enquanto o tema não os sobrescreve.
- 08c5c81: Adiciona a fonte de título `--mz-font-family-display`, com a utility `font-display`. O padrão aponta para `--mz-font-family-sans`, então nada muda visualmente. Os títulos do `Dialog`, `AlertDialog`, `Drawer`, `Card`, `Popover`, `Alert` e `Toast` passam a usá-la, e um tema dá a eles uma fonte própria sobrescrevendo só esse token. O guia de Tema explica como evitar o negrito falso em fontes de um peso só (`font-synthesis-weight: none`).
- 7098e4e: `Radio.Group` ganha a prop `variant`. Com `variant="card"`, cada opção vira um cartão com borda, clicável em qualquer ponto, que aceita conteúdo mais rico, como uma amostra de cor ou uma descrição. O cartão escolhido mantém a bolinha preenchida (o estado não depende só da cor) e ganha borda, anel e fundo na cor primária, e o anel de foco do teclado fica no cartão inteiro. A disposição dos cartões fica com quem usa, via `className` (por exemplo `grid grid-cols-3`). O padrão `variant="default"` não muda nada. Novo tipo exportado: `RadioVariant`.
- 0d48d3b: Adiciona os raios `--mz-radius-2xl` (16px) e `--mz-radius-3xl` (24px), com os mesmos valores das utilities `rounded-2xl` e `rounded-3xl` do Tailwind, e os tokens de componente `--mz-button-radius` (padrão `--mz-radius-md`), `--mz-card-radius` (padrão `--mz-radius-lg`) e `--mz-dialog-radius` (padrão `--mz-radius-lg`). O `Button`, o `IconButton`, o `Link` com cara de botão, o `Card`, o `Dialog` e o `AlertDialog` passam a ler esses tokens, então um tema arredonda cada um sem mexer nos outros. Nada muda visualmente enquanto o tema não os sobrescreve.
- 92b3a6f: Adiciona a **SortableList**, lista reordenável ([ADR 0031](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0031-sortable-list.md)):
  
  - Composta (`Root`, `Item`, `Handle`, `MoveButtons`), em linha (`layout="list"`) ou em grade (`layout="grid"`).
  - Controlada: `value` com os ids na ordem e `onValueChange(value, details)` a cada mudança; `onValueCommitted` quando a ordem é final, para gravar.
  - Arraste pela alça com o mouse ou com o dedo, que segura por `touchDelay` (250 ms) antes de arrastar, para não brigar com a rolagem. Escape cancela o arraste.
  - Teclado: setas, Home e End na alça, e botões de mover em cada item. O foco segue o item e a nova posição é anunciada a leitores de tela.
  - Todos os textos lidos por leitor de tela são sobrescritos por props (`getAnnouncement`, `instructions`, `getLabel`, `getPreviousLabel`, `getNextLabel`).
- ec19970: `Table.Row` ganha a prop `selected`, que pinta a linha com o `bg-primary-subtle` e põe `data-selected` no `<tr>`, inclusive na primeira coluna fixa (`stickyFirstColumn`) e sob o ponteiro. A tabela continua sem estado de seleção (ADR 0022): quem usa guarda a seleção e põe um `Checkbox` com `aria-label` em cada linha. A nova story "Row Selection" documenta o padrão completo: caixa por linha, "selecionar todos" no cabeçalho com estado indeterminado e uma `ActionBar` com as ações em lote enquanto houver seleção.

### Patch Changes

- b831bfe: O `Input` com `type="date"` (e `time`, `datetime-local`, `month` e `week`) ganha duas correções embutidas: o anel de foco aparece sempre que o campo tem foco, inclusive no botão do calendário, onde o Chrome não aplica `:focus-visible`; e no Safari do iOS o campo perde a aparência nativa, cabe na coluna (sem a largura mínima própria que fazia um campo invadir o outro) e alinha a data no início. As novas stories "Date Field" e "Date Range Pair" mostram o campo de data e o par início e fim. Os outros tipos de `Input` não mudam. O DatePicker completo continua fora do escopo (ADR 0015).
- Updated dependencies [b750396]
- Updated dependencies [64abd45]
- Updated dependencies [97c3f2f]
- Updated dependencies [aeb6bca]
- Updated dependencies [08c5c81]
- Updated dependencies [abdedcc]
- Updated dependencies [0d48d3b]
  - @matzarpellon/tokens@0.4.0

## 0.6.0

### Minor Changes

- 9f693d4: Adiciona componentes de estrutura de app ([ADR 0027](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0027-scope-extension-app-shell.md)):
  
  - **Sidebar**: menu lateral de navegação, composto (`Root`, `Header`, `Content`, `Group`, `GroupLabel`, `List`, `Item`, `Footer`), com a página atual marcada por `aria-current="page"` e itens que aceitam `render` (por exemplo, o `Link` do Next.js).
  - **BottomNav**: barra de navegação no rodapé para telas estreitas, com ícone e rótulo, área de toque de 44px, área segura do aparelho e `position` `fixed` ou `static`.
  - **ActionBar**: barra para as ações de um formulário ou tela, com `position` `fixed`, `sticky` ou `static`, alinhamento `end`, `between` ou `stretch` e área segura.
  - **MonthStepper**: troca o mês com botões de anterior e próximo e mostra o mês formatado pelo `Intl`. O valor é `{ year, month }`, com o mês de 1 a 12, e aceita `min`, `max`, `locale`, `format` e rótulos próprios.
  - **`Select.Trigger`** ganha `variant="pill"`, um gatilho arredondado e compacto para filtros. O padrão não muda.
  - **`Progress`** ganha o modo empilhado: `segments` (valor, tom e rótulo de cada parte do mesmo total) e `showLegend`. Cada parte é lida por leitores de tela numa lista, visível ou não. A API de um valor só não muda.

### Patch Changes

- da41702: Adiciona os tokens de **preenchimento gráfico** `--mz-color-fill-*` (`primary`, `neutral`, `info`, `success`, `warning` e `danger`, nas utilities `bg-fill-*`), com valor claro e escuro. Cada um tem contraste de pelo menos 3:1 contra o `bg-muted` e as superfícies, nos dois modos. Os primitivos ganham `sky.400`, `sky.700`, `red.400`, `green.400` e `amber.700`.
  
  O `Progress` passa a usar esses tokens na barra simples e nas partes do modo empilhado. Corrige o contraste da barra simples no modo escuro, que estava em 2,88:1, e deixa `primary` e `info` com cores diferentes.
- Updated dependencies [da41702]
  - @matzarpellon/tokens@0.3.0

## 0.5.0

### Minor Changes

- 592e3bb: Badge: novo tamanho `xs` (texto de 11px semibold, padding de 3px × 8px, altura dada pela linha do texto) e a prop `inline`, que alinha o badge na linha de base do texto ao redor, para usar no meio de uma frase ou de uma célula de tabela. Sem `inline`, o badge continua centralizado na linha, como antes.
  
  Tokens: novo tamanho `2xs` na escala tipográfica (`--mz-font-size-2xs`, 11px, com `--mz-font-line-height-2xs`, 12px), exposto como a utility `text-2xs`.
- c9d4451: `Button`: novas variantes `primary-outline` (borda e texto na cor primária) e `danger-outline` (borda e texto na cor de perigo), com fundo da superfície e hover tingido com `primary-subtle` / `danger-subtle`. Os pares passam no contraste WCAG AA nos modos claro e escuro.
  
  `Button`: novos tamanhos `touch` (44px, o `md` com a altura mínima de área de toque) e `xl` (52px). O `lg` continua com 48px. O `IconButton` e o `Link` com `variant="button"` ganham as mesmas variantes e tamanhos.
  
  `@matzarpellon/tokens`: primeiro token de componente, `--mz-button-font-weight` (padrão `var(--mz-font-weight-medium)`, sem mudança visual). Para deixar todos os botões em semibold, sobrescreva no CSS do projeto: `:root { --mz-button-font-weight: var(--mz-font-weight-semibold); }`. Os tokens de componente ficam em `packages/tokens/src/component/`.
- 655b869: `Card`: nova prop `padding` (`none`, `sm`, `md` ou `lg`; o padrão `md` é o espaçamento de antes). `padding="none"` tira o padding e o espaço entre as partes, para conteúdo que vai até a borda (uma tabela, uma lista) ou para espaçamentos que mudam por tamanho de tela, definidos por `className`.
  
  Novo token de componente `--mz-card-border-color`, a cor da borda do `Card` com contorno. O padrão é `var(--mz-color-border-default)`, então nada muda visualmente; um tema pode sobrescrevê-lo para dar aos cards uma borda mais forte que as divisórias de dentro. Os tokens de componente são declarados de novo em cada bloco de modo do `tokens.css` e não viram utility do Tailwind (ADR 0025).
- efbaf92: Adiciona o **FileInput** ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md)): escolha de arquivo com um gatilho que tem a cara do `Button` (mesmas `variant` e `size`, padrão `secondary`) e o nome do arquivo escolhido ao lado. O `<input type="file">` nativo fica invisível, esticado por cima do gatilho: recebe o foco (com o anel de foco no gatilho), abre o seletor do sistema com clique, toque, Enter e Espaço, e envia o arquivo num formulário nativo pelo `name`. Aceita `accept`, `multiple` e os demais atributos do input, repassa a `ref` para o input nativo e se integra ao `Field` (rótulo, descrição, erro, `required` e `aria-invalid`). `onFilesChange` entrega a lista de arquivos (vazia quando a seleção é limpa), sem tirar o `onChange` nativo. `hideFileName` esconde o nome só da tela, `clearable` mostra um botão que limpa a seleção, e o reset do formulário também limpa. Todos os textos ("Choose file", "No file chosen", "Clear selection") podem ser trocados por prop.
- 941e549: `Input` ganha a opção `autoWidth` ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md)): a caixa abraça o conteúdo e o campo cresce com o valor digitado (`field-sizing: content`), a partir de uma largura mínima, o que serve para um valor em destaque com fonte grande, como um campo de valor em reais. Navegadores sem `field-sizing` mostram uma largura fixa de cerca de dez caracteres.
  
  Os adornos (`startAdornment` e `endAdornment`) agora levam `aria-disabled` quando o campo está desabilitado, para que o texto esmaecido de um adorno como "R$" não seja apontado como falta de contraste pelo axe. A documentação explica como ligar um adorno que dá sentido ao valor a leitores de tela: com a unidade no rótulo ou com `aria-describedby` apontando para o adorno. Quem usa o `Input` sem as props novas não vê mudança.
- 4480c42: Adiciona o **NativeSelect** ([ADR 0024](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md)): um select sobre o `<select>` do navegador, que abre o seletor do sistema (mais fácil de usar no celular). Tem a aparência, os tamanhos (`sm`, `md`, `lg`) e os estados do `Input` (foco, inválido, desabilitado), com uma seta que não recebe cliques e pode ser trocada pela prop `icon`. Dentro de um `Field.Root`, o rótulo, a descrição, o erro e o `aria-invalid` se ligam sozinhos. Aceita `<option>` e `<optgroup>` como filhos e os atributos do `<select>` nativo, funciona controlado (`value` + `onValueChange`) ou não controlado (`defaultValue`) e, no modo escuro, a lista nativa acompanha o tema. Não substitui o `Select`, que continua sendo o controle com lista própria.
- 8bacc1e: O `Switch` ganha a prop `size` (`"md"` | `"lg"`). O `md` é o tamanho de antes e continua sendo o padrão, sem mudança visual. O `lg` tem trilho de 26×44px e polegar de 20px, para telas de toque, e dispensa ajustes com seletores como `[&>span]` no `className`.
  
  Os dois tamanhos ganham uma área de toque invisível, centrada no trilho, sem mudar o tamanho visível nem o layout: 44px de altura no `lg` e 24px no `md` (mínimo do critério 2.5.8 da WCAG 2.2). A transição do polegar agora some também quando o usuário prefere movimento reduzido.
- ab0f868: ToggleGroup ganha duas variantes novas (issues #42 e #43):
  
  - `variant="segmented"`: controle segmentado, com os itens de mesma largura sobre um trilho neutro (`bg-muted`) e o item escolhido em superfície elevada com sombra (`shadow-sm`). Para duas a quatro opções exclusivas; com `className="w-full"` o trilho ocupa a largura do contêiner.
  - `variant="chip"`: pílulas que quebram em várias linhas, com o item escolhido em fundo e borda na cor primária (`primary-subtle` e `primary-text`). Funciona com seleção única e com `multiple`.
  
  A variante padrão continua `outline`, sem mudança visual.

### Patch Changes

- a59691c: As alturas de linha `--mz-font-line-height-*` agora são proporções sem unidade (as mesmas do Tailwind) em vez de `rem` fixo. Com `text-xs` a `text-3xl` o resultado é o mesmo, mas a altura de linha passa a acompanhar a fonte num texto com tamanho arbitrário (`text-[15px]`) ou dentro de um elemento com outro tamanho. Quem sobrescreve esses tokens num tema deve usar números sem unidade.
- Updated dependencies [592e3bb]
- Updated dependencies [c9d4451]
- Updated dependencies [655b869]
- Updated dependencies [a59691c]
  - @matzarpellon/tokens@0.2.0

## 0.4.0

### Minor Changes

- 6ea25e4: Adiciona o **Combobox** ([ADR 0023](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0023-combobox.md)): um campo de texto com sugestões que abrem enquanto se digita, construído sobre o Autocomplete da Base UI. Serve para buscas que levam ao resultado escolhido: quem usa pode carregar e filtrar os itens por conta própria (`filter={null}`), controlar o texto e reagir à escolha com `onItemSelect`, sem guardar valor. Os itens aceitam conteúdo livre (`ItemText` e `ItemDescription` para duas linhas), `Status` e `Empty` anunciam carregando, erro, contagem e "nenhum resultado" a leitores de tela, e o campo tem a aparência do `Input`, com um tamanho `xl` para buscas de destaque. Todos os textos vêm de quem usa.
- 63ccbe0: Adiciona a **Table** ([ADR 0022](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0022-table.md)): tabela composta em HTML puro (`Table.Root`, `Caption`, `Header`, `Body`, `Footer`, `Row`, `HeaderCell` e `Cell`), sem estado interno. Rola na horizontal quando não cabe, virando uma região com foco pelo teclado, e tem densidade compacta, células numéricas alinhadas, destaque da linha sob o ponteiro e primeira coluna fixa. As células aceitam `className` e `style` para pintura individual, como um mapa de calor.

## 0.3.0

### Minor Changes

- 710a5d4: Adiciona cinco componentes ([ADR 0020](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0020-scope-extension-forms-overlays.md)):
  
  - **AlertDialog**: confirmação que exige resposta, para ações destrutivas.
  - **Drawer**: painel modal que desliza de uma borda da tela.
  - **ToggleGroup**: grupo de botões de alternância, com seleção única ou múltipla.
  - **Fieldset**: agrupa campos de formulário sob uma legenda.
  - **CheckboxGroup**: grupo de Checkbox com valor compartilhado.
- 19f1bd1: Adiciona o **Carousel** ([ADR 0021](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0021-carousel.md)): mostra um slide por vez, no padrão de carrossel do WAI-ARIA. Tem troca automática opcional, que pausa com o mouse, o foco ou o dedo e respeita a preferência por movimento reduzido, além de botões de anterior e próximo, indicadores e deslize no celular. Todos os textos podem ser sobrescritos por prop.

## 0.2.0

### Minor Changes

- f7269bc: Adiciona sete componentes ([ADR 0019](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0019-scope-extension.md)):
  
  - **Popover**: painel interativo ancorado a um gatilho, na camada `popover`.
  - **Accordion**: seções que abrem e fecham, com animação de altura só em CSS.
  - **Avatar**: foto em círculo, com iniciais ou ícone como alternativa.
  - **Separator**: linha horizontal ou vertical entre grupos de conteúdo.
  - **Progress**: barra de progresso determinada ou indeterminada.
  - **Breadcrumb**: trilha de navegação até a página atual.
  - **Pagination**: navegação entre páginas, com botões ou links e reticências.

## 0.1.1

### Patch Changes

- 35ee085: O `lucide-react` passa a ser dependência do `@matzarpellon/ui`, e não mais peer dependency opcional. Antes, o build de um projeto sem o `lucide-react` instalado falhava, porque os componentes usam ícones dele por dentro.

## 0.1.0

### Minor Changes

- d0c739a: Adiciona o `Alert`, para comunicar o estado de uma seção.
  
  - É composto: `Alert.Root`, `Alert.Title` (opcional), `Alert.Description` e `Alert.Action` (opcional, para um `Button` ou outro controle, que fica na ordem normal do Tab).
  - Tem os tons `info`, `success`, `warning` e `danger`, com cores de tokens semânticos nos modos claro e escuro.
  - O papel ARIA acompanha a urgência: `status` (educado) para `info` e `success`, `alert` (assertivo) para `warning` e `danger`. A prop `role` sobrescreve o padrão.
  - Cada tom tem um ícone padrão do `lucide-react` (`Info`, `CircleCheck`, `TriangleAlert`, `CircleAlert`), escondido do leitor de tela. A prop `icon` troca o ícone por qualquer outro, e `icon={null}` o remove.
- 520c142: Adiciona o componente `Badge`, que marca um status ou uma contagem. É um `<span>` em HTML puro com os tons `neutral`, `info`, `success`, `warning` e `danger` (exportados como `badgeTones` e pelo tipo `BadgeTone`; os quatro status são os mesmos do `Alert`), as variantes `solid` e `subtle` e os tamanhos `sm` e `md`. Todas as combinações de tom e variante passam no contraste AA nos modos claro e escuro. Aceita `className` (a classe do projeto vence), `ref` e as props nativas do `<span>`.
- 2f19659: Completa o `Button` com estado de carregamento, ícones e `focusableWhenDisabled`.
  
  - `loading` bloqueia o acionamento, mostra o `Spinner` sobre o conteúdo sem mudar a largura do botão e mantém o foco nele. O botão fica com `aria-busy` e o texto lido pelo leitor de tela (padrão `"Loading…"`) pode ser trocado pela prop `loadingLabel`.
  - `startIcon` e `endIcon` mostram um ícone antes e depois do texto, com o tamanho ajustado ao `size` e escondido do leitor de tela. Funciona com o `lucide-react`, com outra biblioteca ou com um `<svg>` qualquer.
  - `focusableWhenDisabled` mantém um botão `disabled` na ordem do Tab (com `aria-disabled`), para que ele possa explicar por que está desabilitado, sem ser acionado.
- dabbc10: Adiciona o `Card`.
  
  - É composto (`Card.Root`, `Card.Header`, `Card.Title`, `Card.Description`, `Card.Body`, `Card.Footer`). Toda parte é opcional e pode aparecer em qualquer ordem: o `Card.Root` cuida do padding e do espaço entre as partes.
  - Tem as variantes `outlined` (padrão, borda sobre a superfície) e `elevated` (sombra sobre a superfície elevada), nos modos claro e escuro.
  - O `Card.Title` é um `<h3>` por padrão. Use a prop `render` para escolher o nível de heading certo para a página, por exemplo `render={<h2 />}`, ou `render={<div />}` quando o título não deve ser um heading. Todas as partes aceitam `render`, como `<Card.Root render={<article />}>`.
  - Como usa o `useRender` da Base UI, o arquivo declara `"use client"`.
- a9eb3da: Adiciona o `Checkbox`.
  
  - Estados marcado, desmarcado e misto (`indeterminate`, anunciado como "misto"), alternados com Espaço. O indicador (visto ou traço) usa os ícones `Check` e `Minus` do `lucide-react`, como define o ADR 0012, então quem usa o `Checkbox` precisa ter o `lucide-react` instalado.
  - Integra-se ao `Field`: envolvido por `Field.Label`, ganha nome acessível, descrição, e recebe `required`, `invalid` e `disabled` do `Field.Root`. Fora de um `Field`, nomeie com `aria-label`.
  - Funciona controlado (`checked` + `onCheckedChange`) e não controlado (`defaultChecked`), e envia `value` (padrão `"on"`) sob `name` num `form` nativo quando marcado.
  - Os estados hover, foco, inválido e desabilitado seguem a definição compartilhada dos controles de formulário. O hover dela não troca mais a borda de controles marcados.
  - O `Field.Label` dá mais espaço entre o controle e o texto quando envolve um checkbox ou um switch.
- 9a7e456: Adiciona o `Dialog`, uma janela modal sobre a Base UI.
  
  - Componente composto: `Dialog.Root`, `Dialog.Trigger` (use `render` para envolver um `Button`), `Dialog.Content` (backdrop + painel, num portal), `Dialog.Header`, `Dialog.Title`, `Dialog.Description`, `Dialog.Footer` e `Dialog.Close`.
  - `Dialog.Content` tem os tamanhos `sm`, `md` (padrão) e `lg`, que limitam a largura máxima do painel, e nunca passa da viewport.
  - Ao abrir, o foco entra no Dialog e fica preso nele; ao fechar, volta ao gatilho. Esc, o clique no backdrop e o `Dialog.Close` fecham o Dialog. O título dá o nome acessível e a descrição, a descrição acessível.
  - Funciona controlado (`open`/`onOpenChange`, com o motivo em `eventDetails.reason`) e não controlado (`defaultOpen`). `disablePointerDismissal` impede que o clique no backdrop feche.
  - `Dialog.Close` é, por padrão, um `IconButton` com um X no canto, com o rótulo "Close", que a prop `label` troca. Com `render`, qualquer botão fecha o Dialog, como um "Cancelar" no `Dialog.Footer`.
  - O painel fica na camada do token `--mz-z-index-modal` e o backdrop na do `--mz-z-index-overlay`. O backdrop usa o token `bg-scrim`, que escurece a página nos dois modos. Os dois aparecem e somem com a animação do padrão de overlay, sem animação quando o usuário prefere reduzir movimento.
- f8ce33f: Adiciona o `DropdownMenu`, um menu de ações aberto por um botão.
  
  - Componente composto: `DropdownMenu.Root`, `DropdownMenu.Trigger` (use `render` para envolver um `Button`), `DropdownMenu.Content` (aceita `side`, `align`, `sideOffset` e as opções de colisão), `DropdownMenu.Item`, `DropdownMenu.Group`, `DropdownMenu.GroupLabel`, `DropdownMenu.Separator` e `DropdownMenu.Shortcut`. Não tem submenus na v1.
  - Enter, Espaço e seta para baixo abrem o menu pelo gatilho, as setas (e Home, End e a digitação do rótulo) navegam entre os itens, Enter aciona o item e Esc fecha e devolve o foco ao gatilho.
  - `DropdownMenu.Item` aceita `onClick`, `icon` (qualquer ícone, escondido dos leitores de tela), `disabled` (o item continua visível e anunciado como indisponível, mas as setas o pulam) e `tone="danger"` para ações destrutivas, com as cores de perigo.
  - `DropdownMenu.Shortcut` mostra o atalho de teclado do item sem entrar no nome acessível dele. Ele não registra o atalho: quem trata as teclas é o projeto.
  - Troca de lado quando não cabe na viewport, fica na camada do token `--mz-z-index-popover` (acima do Dialog, para funcionar dentro dele) e anima a entrada e a saída só com CSS, sem animação quando o usuário prefere reduzir movimento (ADR 0017).
- 2d63f1b: Adiciona o `Field` e o `Input`.
  
  - `Field` é composto (`Field.Root`, `Field.Label`, `Field.Description`, `Field.Error`) e liga sozinho rótulo, texto de ajuda e mensagem de erro ao controle, sem `id` manual. `required`, `invalid` e `disabled` são marcados uma vez no `Field.Root` e chegam ao controle, ao rótulo (indicador de obrigatório, trocável pela prop `requiredIndicator`) e ao leitor de tela.
  - `Input` tem os tamanhos `sm`, `md` e `lg`, com as mesmas alturas do `Button`, adornos antes e depois (`startAdornment` e `endAdornment`, ícone ou texto) e os estados hover, foco, inválido, desabilitado e somente leitura. Funciona controlado e não controlado e envia o valor num `form` nativo.
  - Os estados visuais do `Input` ficam numa definição compartilhada, que os próximos controles de formulário vão reaproveitar.
  - Novos tokens semânticos de cor `color.border.hover` (borda de controle no hover) e `color.border.danger` (borda de controle inválido), com valor claro e escuro e contraste de 3:1 verificado. Utilities: `border-border-hover` e `border-border-danger`.
- 7ad8b36: Adiciona o `IconButton`, para ações só com ícone.
  
  - O rótulo acessível é obrigatório no tipo: a prop `label` (texto) é exigida pelo TypeScript e vira o nome anunciado pelo leitor de tela, para que nenhum botão só com ícone fique mudo. Um `aria-label` não substitui o `label`.
  - Reaproveita o `Button`: mesmas variantes (`primary`, `secondary`, `ghost`, `danger`) e tamanhos (`sm`, `md`, `lg`), em formato quadrado, com a largura igual à altura do `Button` de cada tamanho.
  - Aceita `loading` (com `loadingLabel`), `disabled` e `focusableWhenDisabled` como o `Button`.
  - O ícone vai em `children` ou na prop `icon`. Funciona com o `lucide-react`, com outra biblioteca ou com um `<svg>` qualquer, com o tamanho ajustado ao `size` e escondido do leitor de tela.
- cf60bba: Adiciona o `Link`, para navegação. Em todas as variantes ele é anunciado como link (para ações, use o `Button`).
  
  - Variantes `inline` (dentro do texto corrido, sublinhado, para não depender só da cor), `standalone` (sozinho, sublinhado no hover) e `button`, com a cara do `Button`. Na variante `button`, as props `buttonVariant` e `size` aceitam os mesmos valores do `Button`.
  - `render` troca o `<a>` pelo link de um framework (por exemplo, `<Link render={<NextLink href="/docs" />}>`), mantendo o papel de link, o estilo e o `href`.
  - `external` abre o link em nova aba (`target="_blank"` com `rel="noopener noreferrer"`, que se mantém mesmo quando o projeto passa outro `rel`), mostra o ícone `ExternalLink` do `lucide-react` e anuncia `"(opens in a new tab)"` para o leitor de tela. Esse texto pode ser trocado pela prop `externalLabel`.
  - Foco visível com o anel de foco do sistema, acionado com Enter.
- 029c414: Adiciona o `Radio`, para escolhas exclusivas, sempre dentro de um grupo.
  
  - É composto: `Radio.Group` (o grupo, com papel `radiogroup`), `Radio.GroupLabel` (o rótulo visível, que dá nome ao grupo) e `Radio.Item` (uma opção, nomeada pelo próprio texto). Clicar no texto da opção a seleciona.
  - Tab entra no grupo, na opção selecionada, e as setas movem a seleção entre as opções, pulando as desabilitadas.
  - Integra-se ao `Field`: dentro de um `Field.Root`, o grupo é descrito por `Field.Description` e `Field.Error` e recebe `required` (com o indicador no `Radio.GroupLabel`), `invalid` e `disabled`. Fora de um `Field`, nomeie o grupo com `aria-label`.
  - Funciona controlado (`value` + `onValueChange`) e não controlado (`defaultValue`), e envia o `value` da opção selecionada sob `name` num `form` nativo.
  - Desabilita o grupo inteiro (`disabled` no `Radio.Group` ou no `Field.Root`) ou só uma opção (`disabled` no `Radio.Item`). Os estados hover, foco, inválido e desabilitado seguem a definição compartilhada dos controles de formulário.
- 1395b83: Adiciona o `Select`, para escolher uma opção de uma lista.
  
  - Componente composto: `Select.Root`, `Select.Trigger` (com o visual do `Input`, nos tamanhos `sm`, `md` e `lg`, e um ícone de seta escondido do leitor de tela), `Select.Value` (o texto padrão "Select an option" pode ser trocado por `placeholder`), `Select.Content`, `Select.Item` (com um check na opção escolhida), `Select.Group`, `Select.GroupLabel` e `Select.Separator`.
  - Passe `items` no `Select.Root` para o gatilho mostrar o rótulo da opção escolhida em vez do valor.
  - Teclado: Enter, Espaço ou as setas abrem a lista, as setas navegam, digitar a inicial salta para a opção, Enter escolhe e Esc fecha, devolvendo o foco ao gatilho. Opções desabilitadas continuam alcançáveis pelas setas, mas não podem ser escolhidas.
  - Dentro de um `Field.Root`, é anunciado com o rótulo, a descrição e o erro, e reflete `required`, `invalid` e `disabled`.
  - Funciona controlado (`value` e `onValueChange`) e não controlado (`defaultValue`), e envia o valor num `form` nativo pelo `name`.
  - Segue o padrão de overlay (ADR 0017): abre ao lado do gatilho e troca de lado quando não cabe na viewport (`alignItemWithTrigger` fica desligado por padrão), fica na camada do token `--mz-z-index-popover` (acima de um `Dialog`) e anima só com CSS, sem animação quando o usuário prefere reduzir movimento.
- 47c2561: Adiciona o `Skeleton`, que mostra o layout enquanto o conteúdo carrega.
  
  - Formas `text` (uma linha de texto, na largura toda), `rect` (bloco, como imagem ou cartão) e `circle` (avatar), pela prop `shape`. As dimensões se ajustam por `className` (por exemplo `w-1/2`, `h-8` ou `size-12`), que vence os tamanhos padrão da forma.
  - Pulsa devagar, no ritmo dos tokens de motion, e fica parado quando o usuário pede "reduzir movimento".
  - Fica sempre oculto para leitores de tela (`aria-hidden`). Para anunciar o carregamento, marque a região com `aria-busy="true"` e coloque nela um texto visualmente oculto, como `<span className="sr-only">Carregando…</span>`.
- f4a713d: Adiciona o componente `Spinner`, que indica carregamento indeterminado. Tem os tamanhos `sm`, `md` e `lg` (alinhados aos do Button), é anunciado pelo leitor de tela como `status` com o rótulo padrão "Loading…" (sobrescrevível pela prop `label`), herda a cor do texto via `currentColor` e para de girar quando "reduzir movimento" está ativo.
- 5d878da: Adiciona o `Switch`, para ligar e desligar uma configuração com efeito imediato (para escolhas que só valem ao enviar o formulário, use o `Checkbox`).
  
  - Anunciado como switch e alternado com Espaço.
  - Integra-se ao `Field` como o `Checkbox`: envolvido por `Field.Label`, recebe nome, descrição, `required`, `invalid` e `disabled`.
  - Funciona controlado (`checked` + `onCheckedChange`) e não controlado (`defaultChecked`), e envia `value` (padrão `"on"`) sob `name` num `form` nativo quando ligado.
  - O movimento do botão usa os tokens de motion e respeita `prefers-reduced-motion`.
- 78fbf31: Adiciona as `Tabs`, compostas por `Tabs.Root`, `Tabs.List`, `Tabs.Tab`, `Tabs.Indicator` e `Tabs.Panel`, sobre a Base UI.
  
  - Só na orientação horizontal. As setas esquerda e direita movem o foco entre as abas (voltando ao início no fim), Home e End vão para a primeira e a última, Enter ou Espaço ativam a aba focada e Tab leva ao painel ativo.
  - Abas desabilitadas (`disabled`) não podem ser ativadas e são puladas pelas setas, mas continuam visíveis para o leitor de tela (com `aria-disabled`).
  - Os papéis `tablist`, `tab` e `tabpanel` e o estado selecionado são anunciados, e cada painel recebe o nome da sua aba. Dê um `aria-label` ao `Tabs.List` quando houver mais de um conjunto de abas na página.
  - Funciona controlado (`value` + `onValueChange`) e não controlado (`defaultValue`).
  - O `Tabs.Indicator`, opcional, fica dentro do `Tabs.List` e desliza até a aba ativa com uma transição curta, que é desligada com "reduzir movimento".
- 8c1be52: Adiciona o `Textarea`, para textos longos.
  
  - Tem o mesmo visual e os mesmos estados do `Input` (hover, foco, inválido, desabilitado e somente leitura), reaproveitando a definição compartilhada dos controles de formulário.
  - Dentro de um `Field.Root`, é anunciado com rótulo, descrição e erro, e herda `required`, `invalid` e `disabled`.
  - Tamanhos `sm`, `md` e `lg`, que mudam o texto e o espaçamento interno. A altura inicial vem de `rows` (3 por padrão) e o usuário pode redimensionar na vertical.
  - Funciona controlado (`value` e `onValueChange`) e não controlado (`defaultValue`) e envia o valor num `form` nativo.
- ad01e62: Adiciona o `Toast`, para mensagens curtas que aparecem e somem sozinhas.
  
  - API imperativa, que funciona fora de componentes React: `toast.add({ tone, title, description, action, timeout })` devolve o id, `toast.update(id, …)` muda um toast aberto e `toast.dismiss(id?)` fecha um ou todos. O `toast` é o gerenciador padrão; `createToastManager()` cria outro, para um `Toaster` separado.
  - O `<Toaster />` é montado uma vez perto da raiz do app e renderiza a pilha no canto inferior direito, na camada de z-index de toast, com a animação de fade do padrão de overlay (desligada com `prefers-reduced-motion`).
  - Os mesmos tons e ícones do `Alert` (`info`, `success`, `warning`, `danger`). A região é uma região viva educada; `warning` e `danger` são anunciados de forma assertiva (a opção `priority` sobrescreve).
  - Cada toast fecha sozinho depois do `timeout` (padrão 5000 ms, `0` desliga), e os timers pausam com o ponteiro em cima ou o foco do teclado dentro dos toasts. F6 leva o foco aos toasts e o devolve.
  - Ação opcional (um `Button`, que fecha o toast depois do `onClick`) e botão de fechar (`IconButton`), ambos alcançáveis pelo teclado. Os textos padrão `"Close"` e `"Notifications"` são sobrescritos por `closeLabel` e `aria-label`.
  - `className` estiliza a região que guarda os toasts, e `toastClassName` estiliza cada toast.
- 0e37db4: Adiciona o `Tooltip`, o primeiro overlay do sistema.
  
  - Componente composto: `Tooltip.Provider` (atrasos compartilhados entre os tooltips), `Tooltip.Root`, `Tooltip.Trigger` (use `render` para envolver um `Button`) e `Tooltip.Content` (aceita `side`, `align`, `sideOffset` e as opções de colisão).
  - Abre com hover e com foco, fecha com Esc, ao perder o foco e quando o ponteiro sai. Enquanto aberto, o conteúdo descreve o gatilho (`role="tooltip"` e `aria-describedby`).
  - Troca de lado quando não cabe na viewport, fica na camada do token `--mz-z-index-tooltip` e anima a entrada e a saída só com CSS, sem animação quando o usuário prefere reduzir movimento.
  - Com `focusableWhenDisabled`, um `Button` desabilitado pode explicar pelo `Tooltip` por que está desabilitado.
  - O padrão de overlay (camada, animação e posicionamento) fica num módulo compartilhado, que Dialog, DropdownMenu, Select e Toast vão reaproveitar (ADR 0017).

### Patch Changes

- 546f7e6: Corrige o anel de foco invisível do `Button` e dos controles de formulário (`Input`, `Textarea`, `Checkbox`, `Switch`). No Tailwind 4, o `outline-none` também zera o estilo do contorno, então o foco só definia a largura e nenhum anel aparecia. Agora o foco define o contorno como sólido.
- Updated dependencies [2d63f1b]
- Updated dependencies [0bd648a]
  - @matzarpellon/tokens@0.1.0

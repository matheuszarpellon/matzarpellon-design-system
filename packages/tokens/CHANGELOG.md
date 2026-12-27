# @matzarpellon/tokens

## 0.6.0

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

## 0.5.0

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

## 0.4.1

### Patch Changes

- 851ba2f: Alturas de linha exatas e raio cheio infinito, como no Tailwind (#71).
  
  - `--mz-font-line-height-*` sai no CSS como a divisão exata, `calc(altura / tamanho)` (por exemplo `calc(1 / 0.75)` no `xs`), em vez do decimal arredondado (`1.3333333333333333`). Com o decimal, uma linha de 12px dava 15,99999px, o navegador arredondava para baixo e uma página com muitas linhas ficava mais baixa do que com a escala do próprio Tailwind: só importar o `styles.css` mudava o layout de quem já usava os padrões dele. O `tokens.json` continua com a proporção em número.
  - `--mz-radius-full` passa de `9999px` para `calc(infinity * 1px)`, o mesmo do `rounded-full` do Tailwind.

## 0.4.0

### Minor Changes

- b750396: Cores de destaque da marca (#60, [ADR 0029](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0029-accent-colors.md)).
  
  - Tokens semânticos `--mz-color-accent-*`, `--mz-color-accent-2-*` e `--mz-color-accent-3-*` (`default`, `hover`, `fg`, `subtle` e `text`, nas utilities `bg-accent`, `text-accent-fg`, `bg-accent-2-subtle`…), com valor claro e escuro que passa WCAG AA. O tema padrão traz violeta, verde-azulado e rosa; os primitivos ganham `violet`, `teal` e `pink`.
  - `Button`, `IconButton` e `Link` com `variant="button"`: variantes `accent`, `accent-2` e `accent-3`.
  - `Badge`: tons `accent`, `accent-2`, `accent-3` e `primary`, sólido e suave.
  - `ToggleGroup`: prop `tone` no `Root` (`primary`, `accent`, `accent-2`, `accent-3` ou `inverse`) para a cor do item pressionado. `inverse` deixa o item escolhido com o fundo na cor do texto e o texto claro. Sem a prop, nada muda. A lista de tons é exportada como `toggleGroupTones`.
- 64abd45: Adiciona os tokens de espessura de borda `--mz-border-width-default` (contorno de superfícies: Card, Dialog, AlertDialog, Drawer, Popover, listas do Select, Combobox e DropdownMenu, Alert, Toast), `--mz-border-width-divider` (linhas da Table, do Accordion e das Tabs, Separator, bordas da Sidebar, BottomNav e ActionBar) e `--mz-border-width-control` (Input, Textarea, Select, Combobox, NativeSelect, FileInput, Checkbox, Radio, Switch, Button com borda e ToggleGroup), todos com 1px. Todo componente com borda passa a ler um deles, então um tema engrossa as bordas sem `className` em cada uso. O botão do Switch acompanha a espessura da borda e continua dentro da trilha. Nada muda visualmente enquanto o tema não os sobrescreve.
- 97c3f2f: Sombra e estado pressionado do `Button` e do `Card` por tokens de componente (#55).
  
  - `--mz-button-shadow`, `--mz-button-active-shadow` e `--mz-button-active-translate`: sombra em repouso, sombra enquanto é apertado e deslocamento enquanto é apertado do `Button`, do `IconButton` e do `Link` com cara de botão. Um botão desabilitado ou carregando não se mexe.
  - `--mz-card-shadow`, `--mz-card-active-shadow` e `--mz-card-active-translate`: sombra do `Card` com contorno e estado pressionado do `Card` usado como link (`render={<a href="…" />}`).
  
  Por padrão os seis não têm efeito (sombra transparente e `0px`), então nada muda no visual. O movimento ao apertar é instantâneo, sem transição.
- aeb6bca: Adiciona `--mz-focus-ring-width` e `--mz-focus-ring-offset` (2px cada), lidos pelo anel de foco de todos os componentes focáveis. Um tema com bordas mais grossas pode engrossar e afastar o anel para ele continuar visível. Nada muda visualmente enquanto o tema não os sobrescreve.
- 08c5c81: Adiciona a fonte de título `--mz-font-family-display`, com a utility `font-display`. O padrão aponta para `--mz-font-family-sans`, então nada muda visualmente. Os títulos do `Dialog`, `AlertDialog`, `Drawer`, `Card`, `Popover`, `Alert` e `Toast` passam a usá-la, e um tema dá a eles uma fonte própria sobrescrevendo só esse token. O guia de Tema explica como evitar o negrito falso em fontes de um peso só (`font-synthesis-weight: none`).
- abdedcc: Adiciona os pesos `--mz-font-weight-extrabold` (800) e `--mz-font-weight-black` (900), com as utilities `font-extrabold` e `font-black`. Um tema pode apontar `--mz-button-font-weight` e outros pesos para eles. Nenhum componente muda de peso.
- 0d48d3b: Adiciona os raios `--mz-radius-2xl` (16px) e `--mz-radius-3xl` (24px), com os mesmos valores das utilities `rounded-2xl` e `rounded-3xl` do Tailwind, e os tokens de componente `--mz-button-radius` (padrão `--mz-radius-md`), `--mz-card-radius` (padrão `--mz-radius-lg`) e `--mz-dialog-radius` (padrão `--mz-radius-lg`). O `Button`, o `IconButton`, o `Link` com cara de botão, o `Card`, o `Dialog` e o `AlertDialog` passam a ler esses tokens, então um tema arredonda cada um sem mexer nos outros. Nada muda visualmente enquanto o tema não os sobrescreve.

## 0.3.0

### Minor Changes

- da41702: Adiciona os tokens de **preenchimento gráfico** `--mz-color-fill-*` (`primary`, `neutral`, `info`, `success`, `warning` e `danger`, nas utilities `bg-fill-*`), com valor claro e escuro. Cada um tem contraste de pelo menos 3:1 contra o `bg-muted` e as superfícies, nos dois modos. Os primitivos ganham `sky.400`, `sky.700`, `red.400`, `green.400` e `amber.700`.
  
  O `Progress` passa a usar esses tokens na barra simples e nas partes do modo empilhado. Corrige o contraste da barra simples no modo escuro, que estava em 2,88:1, e deixa `primary` e `info` com cores diferentes.

## 0.2.0

### Minor Changes

- 592e3bb: Badge: novo tamanho `xs` (texto de 11px semibold, padding de 3px × 8px, altura dada pela linha do texto) e a prop `inline`, que alinha o badge na linha de base do texto ao redor, para usar no meio de uma frase ou de uma célula de tabela. Sem `inline`, o badge continua centralizado na linha, como antes.
  
  Tokens: novo tamanho `2xs` na escala tipográfica (`--mz-font-size-2xs`, 11px, com `--mz-font-line-height-2xs`, 12px), exposto como a utility `text-2xs`.
- c9d4451: `Button`: novas variantes `primary-outline` (borda e texto na cor primária) e `danger-outline` (borda e texto na cor de perigo), com fundo da superfície e hover tingido com `primary-subtle` / `danger-subtle`. Os pares passam no contraste WCAG AA nos modos claro e escuro.
  
  `Button`: novos tamanhos `touch` (44px, o `md` com a altura mínima de área de toque) e `xl` (52px). O `lg` continua com 48px. O `IconButton` e o `Link` com `variant="button"` ganham as mesmas variantes e tamanhos.
  
  `@matzarpellon/tokens`: primeiro token de componente, `--mz-button-font-weight` (padrão `var(--mz-font-weight-medium)`, sem mudança visual). Para deixar todos os botões em semibold, sobrescreva no CSS do projeto: `:root { --mz-button-font-weight: var(--mz-font-weight-semibold); }`. Os tokens de componente ficam em `packages/tokens/src/component/`.
- 655b869: `Card`: nova prop `padding` (`none`, `sm`, `md` ou `lg`; o padrão `md` é o espaçamento de antes). `padding="none"` tira o padding e o espaço entre as partes, para conteúdo que vai até a borda (uma tabela, uma lista) ou para espaçamentos que mudam por tamanho de tela, definidos por `className`.
  
  Novo token de componente `--mz-card-border-color`, a cor da borda do `Card` com contorno. O padrão é `var(--mz-color-border-default)`, então nada muda visualmente; um tema pode sobrescrevê-lo para dar aos cards uma borda mais forte que as divisórias de dentro. Os tokens de componente são declarados de novo em cada bloco de modo do `tokens.css` e não viram utility do Tailwind (ADR 0025).

### Patch Changes

- a59691c: As alturas de linha `--mz-font-line-height-*` agora são proporções sem unidade (as mesmas do Tailwind) em vez de `rem` fixo. Com `text-xs` a `text-3xl` o resultado é o mesmo, mas a altura de linha passa a acompanhar a fonte num texto com tamanho arbitrário (`text-[15px]`) ou dentro de um elemento com outro tamanho. Quem sobrescreve esses tokens num tema deve usar números sem unidade.

## 0.1.0

### Minor Changes

- 2d63f1b: Adiciona o `Field` e o `Input`.
  
  - `Field` é composto (`Field.Root`, `Field.Label`, `Field.Description`, `Field.Error`) e liga sozinho rótulo, texto de ajuda e mensagem de erro ao controle, sem `id` manual. `required`, `invalid` e `disabled` são marcados uma vez no `Field.Root` e chegam ao controle, ao rótulo (indicador de obrigatório, trocável pela prop `requiredIndicator`) e ao leitor de tela.
  - `Input` tem os tamanhos `sm`, `md` e `lg`, com as mesmas alturas do `Button`, adornos antes e depois (`startAdornment` e `endAdornment`, ícone ou texto) e os estados hover, foco, inválido, desabilitado e somente leitura. Funciona controlado e não controlado e envia o valor num `form` nativo.
  - Os estados visuais do `Input` ficam numa definição compartilhada, que os próximos controles de formulário vão reaproveitar.
  - Novos tokens semânticos de cor `color.border.hover` (borda de controle no hover) e `color.border.danger` (borda de controle inválido), com valor claro e escuro e contraste de 3:1 verificado. Utilities: `border-border-hover` e `border-border-danger`.
- 0bd648a: Adiciona o token semântico `color.bg.scrim` (`--mz-color-bg-scrim`, utility `bg-scrim`): uma camada escura e translúcida nos dois modos, para o fundo de overlays modais como o `Dialog`. Os valores vêm dos novos primitivos `color.black-alpha.50` e `color.black-alpha.70`.

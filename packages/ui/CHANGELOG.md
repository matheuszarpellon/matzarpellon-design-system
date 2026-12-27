# @matzarpellon/ui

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

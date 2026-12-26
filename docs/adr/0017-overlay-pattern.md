# 0017. Padrão de overlay: camada, animação e posicionamento

- Status: Aceito
- Data: 2026-12-26

## Contexto

O Tooltip é o primeiro overlay da v1. Dialog, DropdownMenu, Select e Toast vêm depois ([0015](0015-v1-scope.md)) e precisam empilhar, animar e se posicionar do mesmo jeito. Sem uma definição compartilhada, cada um reinventaria o z-index, a transição e as opções do `Positioner` da Base UI.

## Decisão

- Todo overlay **ancorado a um gatilho** (Tooltip, DropdownMenu, Select) monta as partes `Portal` + `Positioner` + `Popup` da Base UI ([0005](0005-headless-base-ui.md)) dentro de uma única parte `Content` do componente composto. Quem usa passa só o conteúdo e as props de posição (`side`, `align`, `sideOffset`…).
- Os overlays **sem âncora** não têm `Positioner`:
  - O Dialog monta `Portal` + `Backdrop` + `Popup` no `Dialog.Content` e se centraliza na viewport.
  - O Toast não tem `Content`: um único `Toaster`, montado uma vez, renderiza a pilha a partir dos dados de um gerenciador imperativo, numa posição fixa.
- O que se repete fica em `packages/ui/src/components/overlay/overlay.ts`, documentado em JSDoc:
  - **`overlayLayer`**: a classe de z-index de cada tipo de overlay, lida dos tokens `--mz-z-index-*` (`z-(--mz-z-index-tooltip)`), aplicada no elemento posicionado mais externo. A ordem é esta, de baixo para cima:
    - `overlay` (1300): o backdrop do Dialog;
    - `modal` (1400): o painel do Dialog;
    - `popover` (1500): o DropdownMenu e a lista do Select;
    - `toast` (1600);
    - `tooltip` (1700).

    Menus e listas ficam acima da `modal` porque abrem com frequência de dentro de um Dialog, e na camada `dropdown` (1000) ficariam por trás dele. A camada `dropdown` fica reservada para elementos fixos da página que não abrem sobre um Dialog.
  - **`overlayMotion`**: a animação de entrada e saída, só em CSS ([0013](0013-motion.md)), guiada por `data-starting-style` e `data-ending-style`, com os tokens de duração e de easing. Os tipos são três:
    - `kind: "pop"`, opacidade e escala a partir de `--transform-origin`, para overlays ancorados;
    - `kind: "zoom"`, opacidade e escala a partir do centro, para o painel do Dialog;
    - `kind: "fade"`, só opacidade, para backdrops e para o Toast. Fica desligada com `prefers-reduced-motion` e com `data-instant`.
  - **`overlayPositionerDefaults`**: a distância até o gatilho e até a borda da viewport (8px, dois passos da escala de espaçamento) e a prevenção de colisão que troca de lado quando o overlay não cabe (`side: "flip"`, `align: "shift"`). O `overlayPositionerProps` aplica esses padrões em três níveis: os padrões gerais, depois os padrões do componente (por exemplo `side: "bottom"` num menu) e por fim as props de quem usa, ignorando as que vêm `undefined`. O `splitOverlayPositionProps` e o tipo `OverlayPositionKey` separam as props de posição das props do `Popup`.
  - **`overlayList`**: o painel, os itens (destacado e desabilitado), o rótulo de grupo e o separador das listas de escolha, compartilhados pelo DropdownMenu e pelo Select.
- O fundo do Dialog usa o token semântico `color.bg.scrim` (`bg-scrim`), escuro e translúcido nos dois modos.
- Quando a Base UI não liga o overlay ao gatilho para leitores de tela, o componente liga. O Tooltip põe `role="tooltip"` no balão e `aria-describedby` no gatilho enquanto está aberto.

## Consequências

- Os próximos overlays herdam a mesma camada, animação e posição importando o módulo, e uma mudança no padrão vale para todos.
- Um novo tipo de overlay exige um token `--mz-z-index-*` e uma entrada em `overlayLayer`.

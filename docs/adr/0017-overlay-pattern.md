# 0017. Padrão de overlay: camada, animação e posicionamento

- Status: Aceito
- Data: 2026-12-26

## Contexto

O Tooltip é o primeiro overlay da v1. Dialog, DropdownMenu, Select e Toast vêm depois ([0015](0015-v1-scope.md)) e precisam empilhar, animar e se posicionar do mesmo jeito. Sem uma definição compartilhada, cada um reinventaria o z-index, a transição e as opções do `Positioner` da Base UI.

## Decisão

- Todo overlay monta as partes `Portal` + `Positioner` + `Popup` da Base UI ([0005](0005-headless-base-ui.md)) dentro de uma única parte `Content` do componente composto. Quem usa passa só o conteúdo e as props de posição (`side`, `align`, `sideOffset`…).
- O que se repete fica em `packages/ui/src/components/overlay/overlay.ts`, documentado em JSDoc:
  - **`overlayLayer`**: a classe de z-index de cada tipo de overlay, lida dos tokens `--mz-z-index-*` (`z-(--mz-z-index-tooltip)`), aplicada no elemento posicionado mais externo.
  - **`overlayMotion`**: a animação de entrada e saída, só em CSS ([0013](0013-motion.md)), guiada por `data-starting-style` e `data-ending-style`, com os tokens de duração e de easing. `kind: "pop"` (opacidade e escala a partir de `--transform-origin`) para overlays ancorados, `kind: "fade"` para backdrops e overlays soltos. Fica desligada com `prefers-reduced-motion` e com `data-instant`.
  - **`overlayPositionerDefaults`**: a distância até o gatilho e até a borda da viewport (8px, dois passos da escala de espaçamento) e a prevenção de colisão que troca de lado quando o overlay não cabe (`side: "flip"`, `align: "shift"`). O `overlayPositionerProps` aplica esses padrões e deixa as props de quem usa vencerem, ignorando as que vêm `undefined`.
- Quando a Base UI não liga o overlay ao gatilho para leitores de tela, o componente liga. O Tooltip põe `role="tooltip"` no balão e `aria-describedby` no gatilho enquanto está aberto.

## Consequências

- Os próximos overlays herdam a mesma camada, animação e posição importando o módulo, e uma mudança no padrão vale para todos.
- Um novo tipo de overlay exige um token `--mz-z-index-*` e uma entrada em `overlayLayer`.

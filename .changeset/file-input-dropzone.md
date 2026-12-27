---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`FileInput` ganha a variante `variant="dropzone"`: um bloco na largura toda, com borda tracejada e o ícone (`startIcon`), o texto e a nova dica (`hint`) em coluna, que também aceita arquivos soltos (o input nativo cobre o bloco). Enquanto arquivos são arrastados por cima, o bloco fica com `data-dragging` e a borda contínua na cor do foco. O texto padrão é "Choose a file or drop it here" ("Choose files or drop them here" com `multiple`), trocável por `children`, e a dica entra na descrição do input.

O visual da área de soltar vem de tokens de componente novos: `--mz-file-input-dropzone-radius` (`var(--mz-radius-lg)`), `-border-width` (`var(--mz-border-width-control)`), `-border-color` (`var(--mz-color-border-strong)`), `-bg` (`var(--mz-color-bg-surface)`), `-shadow` (transparente), `-min-height` (`7rem`), `-font-size` (`var(--mz-font-size-base)`), `-font-weight` (`var(--mz-font-weight-medium)`) e `-icon-size` (`2rem`). Os que apontam para um token semântico (raio, espessura e cor da borda, fundo, tamanho e peso do texto) são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): não vêm no `tokens.css`, e a área de soltar os lê com o valor de antes como reserva, resolvida no próprio elemento, então um tema numa classe de uma área que muda o semântico continua chegando a ela. A sombra, a altura mínima e o tamanho do ícone, com valores neutros, são declarados. O gatilho com cara de botão não muda.

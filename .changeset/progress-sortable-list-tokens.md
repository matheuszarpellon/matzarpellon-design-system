---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Progress` ganha os tokens opcionais da espessura de cada tamanho, `--mz-progress-height-sm`, `-md`, `-lg` e `-xl` ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)), por exemplo para uma barra de 22px no `xl`. Eles não vêm no `tokens.css`: sem eles, o `Progress` usa a espessura de antes (4px, 8px, 12px e 20px, a partir do `--mz-spacing-base`), lida no próprio elemento. Nada muda sem o tema.

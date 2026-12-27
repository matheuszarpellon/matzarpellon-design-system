---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Radio.Group` ganha a variante `variant="pill"`: cada opção é uma pílula arredondada, sem a bolinha do rádio, numa linha que quebra, para escolhas curtas como uma cor com amostra. A bolinha continua sendo o rádio focável, escondida, então o teclado e o leitor de tela funcionam como nas outras variantes, e o anel de foco contorna a pílula inteira. A escolhida fica preenchida com os tokens novos `--mz-radio-pill-checked-bg` (`var(--mz-color-primary-default)`), que pinta o fundo e a borda, e `--mz-radio-pill-checked-fg` (`var(--mz-color-primary-fg)`), o texto. Os dois são opcionais ([ADR 0032](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0032-optional-component-tokens.md)): sem valor, a pílula lê os semânticos do primário no próprio elemento, então um tema numa classe de uma área que muda o primário também a pinta.

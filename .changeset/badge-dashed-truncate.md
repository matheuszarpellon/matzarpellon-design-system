---
"@matzarpellon/ui": minor
---

`Badge`: variante `dashed` e prop `truncate` (#61).

- `variant="dashed"`: o fundo suave do `subtle` com contorno tracejado na cor do texto, para diferenciar um selo (por exemplo "Sem foto" ou "Oculto") de um cheio sem depender só da cor. Mantém a altura das outras variantes em todos os tamanhos.
- `truncate`: mantém o selo numa linha e termina o texto em reticências quando ele não cabe no contêiner (por exemplo, um selo longo sobre uma foto). O texto inteiro continua no DOM, então o leitor de tela lê tudo.

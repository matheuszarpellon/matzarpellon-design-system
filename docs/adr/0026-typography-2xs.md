# 0026. Tamanho `2xs` na escala tipográfica

- Status: Proposto
- Data: 2026-12-26
- Amplia: [0014](0014-typography-and-scale.md)

## Contexto

O [ADR 0014](0014-typography-and-scale.md) definiu uma escala de cerca de sete tamanhos, de `xs` (12px) a `3xl`. O meu-dinheirinho, primeiro projeto que usa o Badge em texto corrido, tem etiquetas de situação ("Aberta", "Parcela 2/6", "Estorno") com texto de 11px semibold (issue #41). Com só `xs`, essas etiquetas teriam 12px ou um `text-[11px]` fora dos tokens, o que as regras do repositório proíbem.

## Decisão

- A escala ganha um tamanho abaixo do `xs`: `font.size.2xs` = `0.6875rem` (11px), com `font.line-height.2xs` = `1.0909…` (12px a 11px, proporcional como os outros tamanhos desde a correção da [#38](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/38)). Fica com oito tamanhos, de `2xs` a `3xl`.
- O `2xs` é para etiquetas compactas de uma linha (o tamanho `xs` do Badge), nunca para texto corrido nem para rótulos de formulário.
- A altura de linha de 12px é justa de propósito: com o padding de 3px do Badge `xs`, a etiqueta fica com 18px, menor que o Badge `sm` (20px) e dentro da linha de um texto `text-sm` (20px), sem empurrar as linhas vizinhas quando fica no meio de uma frase.

## Consequências

- A utility `text-2xs` passa a existir em todo projeto consumidor.
- Texto de 11px precisa de contraste de texto normal (4.5:1). Os pares de cor do Badge já passam nos dois modos; quem usar `text-2xs` com outros pares precisa conferir.

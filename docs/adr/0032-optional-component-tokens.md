# 0032. Tokens de componente opcionais, lidos com reserva

- Status: Proposto
- Data: 2026-12-27
- Amplia: [0025](0025-component-tokens.md)

## Contexto

A Capivara Cósmica quer trocar os botões próprios pelos do MatZarpellon sem mudar o visual (issues #74 e #75). Os botões dela têm alturas, textos, raios e sombras diferentes por tamanho, hover que não muda nada, borda nas variantes cheias e opacidade de 60% no desabilitado. No `Button`, esses valores estão fixos nas classes (`h-10`, `px-4`, `text-sm`, `hover:bg-muted`, `opacity-50`) ou vêm de um token só para todos os tamanhos (`--mz-button-radius`, `--mz-button-shadow`).

Um token de componente declarado no `tokens.css` (ADR 0025) é resolvido no elemento que o declara. Se `--mz-button-radius-lg` fosse declarado como `var(--mz-button-radius)`, ele seria resolvido no `:root` e nos blocos de modo, e o tema que hoje define `--mz-button-radius` numa classe de uma área (o guia de Tema mostra isso com `.brand-bold`) deixaria de chegar aos botões. O mesmo vale para `hover:bg-muted`, que hoje lê `--mz-color-bg-muted` no próprio botão. Declarar esses tokens mudaria o que se vê para quem já usa o sistema.

## Decisão

1. **Um token de componente pode ser opcional.** Ele fica no JSON DTCG como os outros, com `$extensions["com.matzarpellon"].optional: true`, e o `$value` é o valor que o componente usa enquanto o tema não o define (um valor bruto ou uma referência a um semântico ou a outro token do mesmo componente).
2. **O build não declara os tokens opcionais no `tokens.css`** nem no `theme.css`. Eles continuam no `tokens.json`, com o valor resolvido, para os testes e outras plataformas.
3. **O componente lê o token opcional com a reserva**: `var(--mz-button-height-md, --spacing(10))`, `var(--mz-button-radius-md, var(--mz-button-radius))`. A reserva é exatamente o que o componente usava antes, e é resolvida no próprio componente, então nada muda enquanto o tema não define o token, nem nas áreas com tema próprio.
4. Use um token opcional quando ele substitui um valor que o componente já lia direto (uma utility do Tailwind, um semântico, outro token de componente). Um token que acrescenta um efeito novo com valor bruto neutro (`0px`, sombra transparente, a opacidade de hoje) continua declarado, como no ADR 0025. **Todo token de componente novo que aponta para um token semântico, direto ou dentro de um `calc()` (`calc({spacing.base} * 4)`), é opcional**: declarado, ele seria resolvido no `:root` e nos blocos de modo, e um tema aplicado numa classe de uma área, que muda o semântico, não chegaria ao componente. Os tokens declarados que já apontavam para um semântico antes deste ADR (`--mz-button-font-weight`, `--mz-button-radius`, `--mz-card-border-color`, `--mz-card-radius` e `--mz-dialog-radius`) continuam declarados.
5. O teste `packages/tokens/test/component.test.ts` garante que os opcionais não aparecem no CSS gerado, estão no `tokens.json` nos dois modos e, quando são de cor, apontam para um token que não é primitivo, e que nenhum token declarado aponta para outro token, a não ser os cinco anteriores a este ADR.

## Consequências

- O `Button` ganha tokens opcionais por tamanho (`--mz-button-{height,padding-x,font-size,radius,shadow}-<tamanho>`), de hover (`--mz-button-{secondary,ghost,primary-outline,danger-outline}-hover-bg`), da borda das variantes cheias, da variante `link` e da superfície inversa. O `IconButton` e o `Link` com cara de botão usam os mesmos.
- Como os opcionais não são declarados de novo nos blocos de modo, o tema que usa um valor fixo pode defini-los só no `:root`, numa classe de uma área ou num `@media`. Um opcional de cor que aponta para um semântico segue a regra das cores: o tema o define nos seletores de cada modo.
- O componente repete a reserva que está no `$value` do JSON. O teste de tokens não lê o código dos componentes, então as stories conferem que, sem tema, os valores calculados são os de antes.
- O guia de Tema lista os opcionais numa tabela própria, com a reserva de cada um.

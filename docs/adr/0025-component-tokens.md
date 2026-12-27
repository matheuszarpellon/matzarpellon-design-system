# 0025. Tokens de componente: quando existem e como os temas os usam

- Status: Aceito, ampliado por [0032](0032-optional-component-tokens.md)
- Data: 2026-12-26
- Amplia: [0003](0003-design-tokens.md)

## Contexto

O [ADR 0003](0003-design-tokens.md) prevê uma terceira camada de tokens, a de componente, mas nenhum token dessa camada existia até agora, e o mesmo ADR diz que os temas sobrescrevem só tokens semânticos.

A issue #47 pede que a borda do `Card` com contorno possa ser mais forte que as linhas internas (divisórias de tabela, de lista), sem mudar o token semântico `color.border.default`, que pinta as duas coisas. Isso só é possível com um token restrito ao `Card` que o tema possa sobrescrever.

Um token de componente aponta para um semântico (`var(--mz-color-border-default)`). Uma custom property com `var()` é resolvida no elemento que a declara, e os descendentes herdam o valor já resolvido. Declarado só no `:root`, o token ficaria com a cor do modo claro dentro de uma área aninhada com `data-theme="dark"`.

## Decisão

1. **Um token de componente só é criado quando um tema precisa mudar um componente sem mudar o token semântico que ele usa.** Ele fica em `packages/tokens/src/component/<componente>.json` e, por padrão, aponta para um token semântico, então criá-lo não muda nada visualmente.
2. **Os temas podem sobrescrever tokens de componente**, além dos semânticos. Primitivos continuam fora do contrato. Um token de componente de cor segue a mesma regra das cores semânticas: o tema define o valor em cada modo.
3. **Os tokens de componente são declarados de novo em cada bloco de modo** (`[data-theme="light"]`, `[data-theme="dark"]`, `[data-theme="system"]`) do `tokens.css`, para serem resolvidos de novo onde um modo é declarado.
4. **Tokens de componente não viram utility do Tailwind.** O componente lê a variável direto (`border-(--mz-card-border-color)`), e o `@theme` continua só com tokens semânticos.
5. Nome: `--mz-<componente>-<propriedade>`, por exemplo `--mz-card-border-color`.

## Consequências

- O primeiro token é `--mz-card-border-color`, com padrão `var(--mz-color-border-default)`.
- O teste `packages/tokens/test/component.test.ts` garante que todo token de componente aponta para um semântico, tem o mesmo valor dele nos dois modos e aparece em todos os blocos de modo.
- O ponto 4 do ADR 0003 ("temas sobrescrevem apenas tokens semânticos") passa a valer com a exceção do item 2 acima.
- A lista de tokens de componente cresce aos poucos, a pedido de um tema real, em vez de cada componente ganhar tokens próprios por padrão.
- Um token de componente que não é cor e acrescenta um efeito que o componente não tinha (a sombra e o estado pressionado do `Button` e do `Card`, issue #55) pode ter um valor bruto neutro, como uma sombra transparente ou `0px`, porque nenhum token semântico significa "sem efeito". O item 1 continua valendo no essencial: criar o token não muda nada visualmente. Tokens de componente de cor continuam apontando sempre para um semântico, e o teste verifica as duas regras.
- Um token de componente pode seguir outro token de componente quando a parte que ele estiliza é, por padrão, igual a outro componente (issues #83 e #84): as setas e o botão de pausa do `Carousel` são botões e seguem `--mz-button-radius`, `--mz-button-shadow` e `--mz-button-active-shadow`, e o `--mz-card-radius-lg` segue o `--mz-card-radius`. Assim um tema que já mudava o botão ou o card continua mudando essas partes. O teste verifica que a cadeia não chega a um primitivo e que o valor é o mesmo do token seguido nos dois modos. Como todo token de componente, ele é resolvido onde é declarado: um tema numa classe aninhada define também os tokens que seguem.
- Um token de tamanho ou de espaço pode ser escrito a partir de um semântico (`calc({spacing.base} * 4)`): o build mantém a referência como `var()`, e o valor acompanha um tema que muda a grade.

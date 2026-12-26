# 0002. O código é a fonte da verdade

- Status: Aceito
- Data: 2026-12-26

## Contexto

Design systems costumam escolher uma fonte da verdade: uma ferramenta de design (Figma) ou o código. Manter os dois sincronizados tem custo contínuo. O MatZarpellon não tem cliente nem time de produto aprovando telas.

## Decisão

**Código primeiro.** Tokens e componentes vivem neste repositório. O Storybook é a vitrine e a documentação viva. A v1 não tem biblioteca no Figma.

## Consequências

- Decisões de design são revisadas como código (PRs) e visualizadas no Storybook.
- Como os tokens ficam em JSON DTCG ([0003](0003-design-tokens.md)), dá para alimentar uma biblioteca no Figma com eles no futuro, sem mudar a API dos componentes.
- Um projeto específico ainda pode usar Figma para as próprias telas, com os valores do seu tema.

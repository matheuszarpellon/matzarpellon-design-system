# 0021. Carousel

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md), [0019](0019-scope-extension.md) e [0020](0020-scope-extension-forms-overlays.md)

## Contexto

Um projeto real do autor, uma loja, tem um carrossel de banners na página inicial, escrito à mão: segue o padrão de carrossel do WAI-ARIA, troca sozinho, pausa com o mouse, o foco ou o dedo em cima, tem botão de pausar, setas, bolinhas e deslize no celular. O código é bom, mas está preso aos banners e à identidade visual da loja. É o primeiro componente que chega ao catálogo a partir de uso real, como prevê o [ADR 0001](0001-purpose-and-scope.md).

## Decisão

- O catálogo ganha o **Carousel**, construído em React e HTML puro (a Base UI não tem carrossel), sem biblioteca, seguindo o [padrão de carrossel do WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/).
- API composta: `Carousel.Root`, `Slides`, `Slide`, `Previous`, `Next`, `Indicators` e `PlayPause`. O conteúdo de cada slide é livre.
- Mostra **um slide por vez**. A troca é instantânea, sem animação de deslize.
- A troca automática é opcional (`autoPlay`). Ela pausa enquanto o mouse, o foco ou o dedo estão no carrossel, para de vez com o botão `PlayPause` e nem começa quando a pessoa prefere movimento reduzido.
- Leitores de tela não ouvem cada troca automática (`aria-live="off"`). Com o carrossel parado, o slide escolhido é anunciado (`aria-live="polite"`).

## Consequências

- Vários slides visíveis ao mesmo tempo (uma vitrine com rolagem) ficam fora deste componente. Se virarem necessidade, pedem um novo ADR.
- O projeto que originou o componente pode trocar o próprio carrossel pelo do design system, mantendo o conteúdo e os textos em português pelas props.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020 e 0021 continuam precisando do acordo do autor.

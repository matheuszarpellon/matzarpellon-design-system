# 0031. Ampliação do escopo: lista reordenável (SortableList)

- Status: Aceito
- Data: 2026-12-27
- Amplia: [0015](0015-v1-scope.md)

## Contexto

A Capivara Cósmica, um catálogo de produtos com painel de administração que vai adotar o design system ([issue #53](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/53)), reordena listas no painel: as fotos de um produto, numa grade em que a primeira é a capa, e os banners do carrossel, numa lista. Nas duas telas o arraste é pela alça, com o mouse ou com o dedo (segurando um instante antes, para não brigar com a rolagem da página), e o teclado move cada item com botões de subir e descer. A nova posição é anunciada aos leitores de tela.

O MatZarpellon não tinha componente para isso ([issue #63](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/63)). Reordenar é um padrão comum em painéis e, fora do sistema, cada projeto reescreveria a lógica do arraste, do foco e do anúncio, que é onde mora a parte difícil de acessibilidade. O autor aprovou levar o componente ao catálogo.

## Decisão

O catálogo ganha a **SortableList**, um componente composto e interativo:

- **`SortableList.Root`**: a lista (`<ul>`), em `layout="list"` (itens empilhados, mover é subir e descer) ou `layout="grid"` (colunas, mover é ir para a esquerda e para a direita na ordem de leitura). É sempre **controlada**: `value` é a ordem dos itens (os ids) e `onValueChange` recebe a nova ordem a cada mudança, com o item, a posição de origem e de destino e o motivo (`drag`, `button`, `keyboard` ou `cancel`). `onValueCommitted`, no mesmo espírito do `Slider` da Base UI, avisa quando a ordem é final (depois de um botão ou de uma tecla, e no fim de um arraste que mudou algo), que é a hora de gravar.
- **`SortableList.Item`**: um item (`<li>`) com `value` e `label`. O `label` entra nos nomes acessíveis dos controles e no anúncio.
- **`SortableList.Handle`**: a alça, um `<button>`. Arrasta com o mouse assim que ele anda e com o dedo depois de segurar por `touchDelay` (250 ms por padrão; antes disso, o dedo rola a página). Focada, as setas movem o item uma posição e Home e End o levam ao começo ou ao fim.
- **`SortableList.MoveButtons`**: dois `IconButton` que movem o item uma posição para trás ou para a frente, desligados nas pontas.

Comportamento comum:

- O arraste usa **Pointer Events** direto, sem biblioteca. Os itens trocam de lugar enquanto o ponteiro anda; Escape cancela e devolve a ordem de antes.
- Depois de cada movimento pelo teclado, o **foco segue o item**: volta ao mesmo controle na nova posição ou, na ponta, ao outro botão.
- Cada movimento final é **anunciado** numa região `aria-live="polite"`. A alça é descrita por instruções de uso. Todos esses textos têm padrão em inglês e são sobrescritos por props ([0011](0011-language-policy.md)).
- O item arrastado ganha `data-dragging` e fica esmaecido, com transição de tokens de motion desligada em `prefers-reduced-motion` ([0013](0013-motion.md)). Não há animação de troca de posição: ela exigiria medir e animar em JavaScript.

Segue os ADRs [0005](0005-headless-base-ui.md) (a Base UI não tem esse comportamento, então ele é próprio, sobre HTML e os botões do sistema), [0006](0006-component-api.md) e [0010](0010-accessibility-and-testing.md).

## Consequências

- A Capivara Cósmica pode trocar a grade de fotos e a lista de banners do painel pela SortableList, mantendo a ordem como estado dela.
- Fica de fora, por enquanto: arrastar entre listas diferentes, rolar a página sozinho quando o arraste chega na borda e arrastar pelo item inteiro em vez da alça. Cada um volta como issue se um projeto precisar.
- Atualização ([issue #90](https://github.com/matheuszarpellon/matzarpellon-design-system/issues/90)): o arraste pelo item inteiro entrou como opção (`dragFrom="item"` na `Root`), com as mesmas regras do arraste pela alça (o mouse depois de andar alguns pixels, o dedo depois de segurar por `touchDelay`), e a alça ganhou a forma decorativa (`decorative`), fora do Tab e escondida dos leitores de tela, para itens que têm os botões de mover. O teclado e o leitor de tela continuam cobertos pelos botões de mover. Os espaços, a cor da alça e o raio, a borda e as sombras dos botões de mover viraram tokens opcionais, como no [ADR 0032](0032-optional-component-tokens.md).
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021, 0022, 0023, 0024, 0027 e 0031 continuam precisando do acordo do autor.

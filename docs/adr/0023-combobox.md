# 0023. Combobox

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md)

## Contexto

O primeiro projeto real que usa o design system, um banco de dados de Monster Hunter Wilds em Next.js, tem uma busca global escrita à mão com o [padrão de combobox do WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/). Ela aparece no cabeçalho e, bem maior (cerca de 64px de altura, texto grande), na página inicial. O comportamento é o de "buscar e navegar":

- o índice da busca é baixado só no primeiro foco, e o próprio projeto filtra e ordena os resultados com uma pontuação sua;
- cada resultado tem duas linhas: o nome em negrito, o nome no outro idioma e uma linha de detalhe;
- a lista mostra estados de carregando, erro e "nenhum resultado", e o leitor de tela ouve quantos resultados há;
- escolher um resultado (clique ou Enter) leva à página dele. Não há valor escolhido para guardar.

O [ADR 0015](0015-v1-scope.md) deixou o Combobox para a v2. Com esse uso real, ele entra no catálogo, como prevê o [ADR 0001](0001-purpose-and-scope.md).

A Base UI ([0005](0005-headless-base-ui.md)) traz dois componentes para isso. O **Autocomplete** é um campo de texto livre com sugestões, sem valor escolhido: o valor é o próprio texto. O **Combobox** escolhe um valor (ou vários) de uma lista, e o texto é só o filtro.

## Decisão

- O catálogo ganha o **Combobox**, construído sobre o **`Autocomplete` da Base UI**. O caso principal é buscar e navegar, e nele não existe valor escolhido: o Autocomplete não guarda seleção, abre só quando há texto digitado e deixa o texto sob controle de quem usa. O `Combobox` da Base UI obrigaria a guardar e limpar um valor que a busca descarta logo em seguida.
- O nome público continua **Combobox**, o nome do padrão do WAI-ARIA e o que está na lista da v2. Escolher um valor de uma lista curta já é papel do **Select**. Um combobox que guarda um valor escolhido (com chips, seleção múltipla) fica fora deste ADR e pede um novo, se virar necessidade.
- API composta: `Combobox.Root`, `Input`, `Content`, `List`, `Item`, `ItemText`, `ItemDescription`, `Status`, `Empty`, `Group`, `GroupLabel` e `Separator`.
- **Filtragem por quem usa**: o `Root` filtra sozinho por padrão, mas aceita `filter={null}` para receber a lista já filtrada (e carregada quando quiser) em `items`. O texto pode ser controlado (`value` + `onValueChange`).
- **Escolher é navegar**: o `Root` tem `onItemSelect`, chamado com o valor do item no clique ou no Enter. O componente não guarda nada; quem usa faz o `router.push`.
- **Estados anunciados**: `Combobox.Status` é uma região viva (`role="status"`) para carregando, erro e a contagem de resultados (pode ficar só para leitores de tela). `Combobox.Empty` mostra o "nenhum resultado" quando a lista está vazia e também é anunciado.
- O campo tem a aparência do `Input`, com os tamanhos `sm`, `md` e `lg` e um tamanho **`xl`** (64px, texto `xl`) para buscas de destaque. Funciona dentro de um `Field` ou sozinho, com `aria-label`.
- A lista segue o padrão de overlay ([0017](0017-overlay-pattern.md)): portal, camada `popover`, animação `pop` e posição abaixo do campo, com a largura dele.

## Consequências

- O projeto que originou o componente pode trocar a própria busca pela do design system, mantendo o índice, a pontuação e os textos em português pelas props.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021 e 0023 continuam precisando do acordo do autor. Table, DatePicker e Sidebar seguem na lista da v2.

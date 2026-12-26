# 0022. Table

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md)

## Contexto

O [ADR 0015](0015-v1-scope.md) deixou a Table para a v2. O primeiro projeto real que vai usar o design system, um site de banco de dados de Monster Hunter Wilds em Next.js, tem sete tabelas de dados: atributos de armas, fraquezas de monstros com um mapa de calor, tabelas largas que rolam na horizontal com o nome da linha fixo à esquerda. Sem uma Table no catálogo, cada tabela desse projeto teria estilo próprio, fora dos tokens. Como prevê o [ADR 0001](0001-purpose-and-scope.md), o uso real traz o componente para o catálogo antes da v2.

## Decisão

- O catálogo ganha a **Table**, saindo da lista da v2 do ADR 0015.
- É um componente composto em **HTML puro** (a Base UI não tem tabela), com a semântica nativa de `<table>`: `Table.Root`, `Caption`, `Header`, `Body`, `Footer`, `Row`, `HeaderCell` e `Cell`.
- **Sem estado interno.** Ordenação, paginação, seleção e filtros ficam com quem usa, que renderiza as linhas que quiser (a [Pagination](0019-scope-extension.md) pode ficar ao lado).
- O `Table.Root` envolve a tabela num contêiner que rola na horizontal. Quando a tabela não cabe, o contêiner vira uma região (`role="region"`) com nome e foco pelo teclado, para que dê para rolá-la sem mouse. O nome vem da prop `label` ou do `Table.Caption`.
- Opções visuais por prop: densidade (`default` ou `compact`), alinhamento das células, células numéricas (`tabular-nums`, alinhadas ao fim), destaque da linha sob o ponteiro e primeira coluna fixa (`stickyFirstColumn`).
- Toda célula aceita `className` e `style`, para que quem usa pinte células uma a uma (um mapa de calor, por exemplo).

## Consequências

- Tabelas com ordenação, seleção ou edição embutidas (um "data grid") ficam fora deste componente. Se virarem necessidade, pedem um novo ADR.
- Cabeçalho fixo no topo e colunas redimensionáveis também ficam de fora por enquanto.
- As listas da v2 do ADR 0015 passam a ser DatePicker, Combobox e Sidebar.
- Novos componentes fora das listas dos ADRs 0015, 0019, 0020, 0021 e 0022 continuam precisando do acordo do autor.

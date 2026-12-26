---
"@matzarpellon/ui": minor
---

Adiciona a **Table** ([ADR 0022](https://github.com/matheuszarpellon/matzarpellon-design-system/blob/main/docs/adr/0022-table.md)): tabela composta em HTML puro (`Table.Root`, `Caption`, `Header`, `Body`, `Footer`, `Row`, `HeaderCell` e `Cell`), sem estado interno. Rola na horizontal quando não cabe, virando uma região com foco pelo teclado, e tem densidade compacta, células numéricas alinhadas, destaque da linha sob o ponteiro e primeira coluna fixa. As células aceitam `className` e `style` para pintura individual, como um mapa de calor.

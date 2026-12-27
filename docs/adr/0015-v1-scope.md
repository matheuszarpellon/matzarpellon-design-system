# 0015. Escopo de componentes da v1

- Status: Aceito, ampliado por [0019](0019-scope-extension.md), [0020](0020-scope-extension-forms-overlays.md), [0021](0021-carousel.md), [0022](0022-table.md), [0023](0023-combobox.md), [0024](0024-scope-extension-native-select-input-adornments-file-input.md), [0027](0027-scope-extension-app-shell.md), [0030](0030-scope-extension-empty-state-error-summary.md) e [0031](0031-sortable-list.md)
- Data: 2026-12-26

## Decisão

A v1 entrega a fundação e um conjunto enxuto de componentes:

- **Fundação:** tokens (cor, tipografia, espaçamento, raio, sombra, z-index, motion), temas claro e escuro.
- **Ações:** Button, IconButton, Link
- **Formulário:** Input, Textarea, Select, Checkbox, Radio, Switch, Field (rótulo, texto de ajuda, erro)
- **Feedback:** Alert, Toast, Badge, Spinner, Skeleton
- **Overlay:** Dialog, Tooltip, DropdownMenu
- **Estrutura:** Card, Tabs

**Ficam para a v2:** Table, DatePicker, Combobox, Sidebar.

## Consequências

- O catálogo cresce a partir do uso real, e não de suposições ([0001](0001-purpose-and-scope.md)).

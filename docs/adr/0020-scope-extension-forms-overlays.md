# 0020. Ampliação do escopo: AlertDialog, Drawer, ToggleGroup, Fieldset e CheckboxGroup

- Status: Aceito
- Data: 2026-12-26
- Amplia: [0015](0015-v1-scope.md) e [0019](0019-scope-extension.md)

## Contexto

Depois do [ADR 0019](0019-scope-extension.md), o autor decidiu adicionar peças que quase todo aplicativo acaba precisando e que hoje teriam de ser improvisadas: uma confirmação de ação destrutiva, um painel lateral, um grupo de botões de alternância e o agrupamento acessível de campos de formulário.

## Decisão

O catálogo ganha cinco componentes, todos construídos sobre a Base UI:

- **Overlay:** AlertDialog (confirmação que exige resposta: não fecha com clique fora) e Drawer (painel que desliza de uma borda da tela, construído sobre o Dialog da Base UI, sem gesto de arrastar para fechar). Ambos seguem o [padrão de overlay](0017-overlay-pattern.md).
- **Ações:** ToggleGroup (botões de alternância, com seleção única ou múltipla).
- **Formulário:** Fieldset (agrupa campos sob uma legenda) e CheckboxGroup (grupo de Checkbox com valor compartilhado).

As listas da v2 do ADR 0015 (Table, DatePicker, Combobox, Sidebar) não mudam.

## Consequências

- O AlertDialog não substitui o Dialog: o Dialog continua sendo usado para conteúdo e formulários, e o AlertDialog só para pedir confirmação.
- O Drawer não usa o `Drawer` da Base UI, que existe para gestos e pontos de parada. Se o arraste para fechar virar necessidade, isso pede um novo ADR.
- Os novos componentes seguem as mesmas regras dos outros: só tokens semânticos, stories com axe, testes de teclado e foco e textos padrão em inglês que podem ser sobrescritos por prop.
- Novos componentes fora das listas dos ADRs 0015, 0019 e 0020 continuam precisando do acordo do autor.

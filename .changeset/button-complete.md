---
"@matzarpellon/ui": minor
---

Completa o `Button` com estado de carregamento, ícones e `focusableWhenDisabled`.

- `loading` bloqueia o acionamento, mostra o `Spinner` sobre o conteúdo sem mudar a largura do botão e mantém o foco nele. O botão fica com `aria-busy` e o texto lido pelo leitor de tela (padrão `"Loading…"`) pode ser trocado pela prop `loadingLabel`.
- `startIcon` e `endIcon` mostram um ícone antes e depois do texto, com o tamanho ajustado ao `size` e escondido do leitor de tela. Funciona com o `lucide-react`, com outra biblioteca ou com um `<svg>` qualquer.
- `focusableWhenDisabled` mantém um botão `disabled` na ordem do Tab (com `aria-disabled`), para que ele possa explicar por que está desabilitado, sem ser acionado.

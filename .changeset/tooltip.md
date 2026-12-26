---
"@matzarpellon/ui": minor
---

Adiciona o `Tooltip`, o primeiro overlay do sistema.

- Componente composto: `Tooltip.Provider` (atrasos compartilhados entre os tooltips), `Tooltip.Root`, `Tooltip.Trigger` (use `render` para envolver um `Button`) e `Tooltip.Content` (aceita `side`, `align`, `sideOffset` e as opções de colisão).
- Abre com hover e com foco, fecha com Esc, ao perder o foco e quando o ponteiro sai. Enquanto aberto, o conteúdo descreve o gatilho (`role="tooltip"` e `aria-describedby`).
- Troca de lado quando não cabe na viewport, fica na camada do token `--mz-z-index-tooltip` e anima a entrada e a saída só com CSS, sem animação quando o usuário prefere reduzir movimento.
- Com `focusableWhenDisabled`, um `Button` desabilitado pode explicar pelo `Tooltip` por que está desabilitado.
- O padrão de overlay (camada, animação e posicionamento) fica num módulo compartilhado, que Dialog, DropdownMenu, Select e Toast vão reaproveitar (ADR 0017).

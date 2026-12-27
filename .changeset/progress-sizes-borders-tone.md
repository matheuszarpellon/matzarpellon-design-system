---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

`Progress` ganha:

- os tamanhos `lg` (12px) e `xl` (20px), além de `sm` e `md`;
- a prop `tone` na barra de valor único, com os mesmos tons dos segmentos empilhados (padrão `primary`, como antes);
- a prop `indeterminateStyle`: `pulse` (padrão, a barra cheia pulsando, como antes) ou `empty`, a trilha vazia e parada enquanto o total é desconhecido;
- tokens de componente para a trilha e o indicador: `--mz-progress-track-color` (`var(--mz-color-bg-muted)`), `--mz-progress-border-color` (`var(--mz-color-border-strong)`), `--mz-progress-track-border-width` (`0px`), `--mz-progress-indicator-border-width` (`0px`, a linha no fim do indicador) e `--mz-progress-indicator-radius` (`var(--mz-radius-full)`).

Com os valores padrão nada muda. No valor mínimo, o indicador (que já tinha largura zero) fica escondido, para uma linha de fim do tema não aparecer numa barra vazia.

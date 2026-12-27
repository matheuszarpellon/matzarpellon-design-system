---
"@matzarpellon/ui": patch
---

O `Input` com `type="date"` (e `time`, `datetime-local`, `month` e `week`) ganha duas correções embutidas: o anel de foco aparece sempre que o campo tem foco, inclusive no botão do calendário, onde o Chrome não aplica `:focus-visible`; e no Safari do iOS o campo perde a aparência nativa, cabe na coluna (sem a largura mínima própria que fazia um campo invadir o outro) e alinha a data no início. As novas stories "Date Field" e "Date Range Pair" mostram o campo de data e o par início e fim. Os outros tipos de `Input` não mudam. O DatePicker completo continua fora do escopo (ADR 0015).

---
"@matzarpellon/ui": patch
---

O anel de foco do `Input` de data e hora (`type="date"`, `time`, `datetime-local`, `month` e `week`) e do `Radio.Group` com `variant="card"` passa a ler `--mz-focus-ring-width` e `--mz-focus-ring-offset`, como os outros controles. Antes ele ficava fixo em 2px a 2px e não acompanhava um tema de anel mais grosso. Quem não sobrescreve os tokens não vê diferença (o padrão continua 2px a 2px).

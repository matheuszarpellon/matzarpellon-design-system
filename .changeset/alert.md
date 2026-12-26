---
"@matzarpellon/ui": minor
---

Adiciona o `Alert`, para comunicar o estado de uma seção.

- É composto: `Alert.Root`, `Alert.Title` (opcional), `Alert.Description` e `Alert.Action` (opcional, para um `Button` ou outro controle, que fica na ordem normal do Tab).
- Tem os tons `info`, `success`, `warning` e `danger`, com cores de tokens semânticos nos modos claro e escuro.
- O papel ARIA acompanha a urgência: `status` (educado) para `info` e `success`, `alert` (assertivo) para `warning` e `danger`. A prop `role` sobrescreve o padrão.
- Cada tom tem um ícone padrão do `lucide-react` (`Info`, `CircleCheck`, `TriangleAlert`, `CircleAlert`), escondido do leitor de tela. A prop `icon` troca o ícone por qualquer outro, e `icon={null}` o remove.

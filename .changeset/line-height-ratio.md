---
"@matzarpellon/tokens": patch
"@matzarpellon/ui": patch
---

As alturas de linha `--mz-font-line-height-*` agora são proporções sem unidade (as mesmas do Tailwind) em vez de `rem` fixo. Com `text-xs` a `text-3xl` o resultado é o mesmo, mas a altura de linha passa a acompanhar a fonte num texto com tamanho arbitrário (`text-[15px]`) ou dentro de um elemento com outro tamanho. Quem sobrescreve esses tokens num tema deve usar números sem unidade.

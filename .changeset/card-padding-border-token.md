---
"@matzarpellon/ui": minor
"@matzarpellon/tokens": minor
---

`Card`: nova prop `padding` (`none`, `sm`, `md` ou `lg`; o padrão `md` é o espaçamento de antes). `padding="none"` tira o padding e o espaço entre as partes, para conteúdo que vai até a borda (uma tabela, uma lista) ou para espaçamentos que mudam por tamanho de tela, definidos por `className`.

Novo token de componente `--mz-card-border-color`, a cor da borda do `Card` com contorno. O padrão é `var(--mz-color-border-default)`, então nada muda visualmente; um tema pode sobrescrevê-lo para dar aos cards uma borda mais forte que as divisórias de dentro. Os tokens de componente são declarados de novo em cada bloco de modo do `tokens.css` e não viram utility do Tailwind (ADR 0025).

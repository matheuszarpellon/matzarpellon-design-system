---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Adiciona a fonte de título `--mz-font-family-display`, com a utility `font-display`. O padrão aponta para `--mz-font-family-sans`, então nada muda visualmente. Os títulos do `Dialog`, `AlertDialog`, `Drawer`, `Card`, `Popover`, `Alert` e `Toast` passam a usá-la, e um tema dá a eles uma fonte própria sobrescrevendo só esse token. O guia de Tema explica como evitar o negrito falso em fontes de um peso só (`font-synthesis-weight: none`).

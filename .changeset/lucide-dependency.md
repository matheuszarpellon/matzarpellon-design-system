---
"@matzarpellon/ui": patch
---

O `lucide-react` passa a ser dependência do `@matzarpellon/ui`, e não mais peer dependency opcional. Antes, o build de um projeto sem o `lucide-react` instalado falhava, porque os componentes usam ícones dele por dentro.

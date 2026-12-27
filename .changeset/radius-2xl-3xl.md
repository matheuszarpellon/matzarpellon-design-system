---
"@matzarpellon/tokens": minor
"@matzarpellon/ui": minor
---

Adiciona os raios `--mz-radius-2xl` (16px) e `--mz-radius-3xl` (24px), com os mesmos valores das utilities `rounded-2xl` e `rounded-3xl` do Tailwind, e os tokens de componente `--mz-button-radius` (padrão `--mz-radius-md`), `--mz-card-radius` (padrão `--mz-radius-lg`) e `--mz-dialog-radius` (padrão `--mz-radius-lg`). O `Button`, o `IconButton`, o `Link` com cara de botão, o `Card`, o `Dialog` e o `AlertDialog` passam a ler esses tokens, então um tema arredonda cada um sem mexer nos outros. Nada muda visualmente enquanto o tema não os sobrescreve.

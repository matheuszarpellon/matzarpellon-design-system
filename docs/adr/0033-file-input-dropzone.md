# 0033. FileInput: área de soltar em bloco

- Status: Proposto
- Data: 2026-12-27
- Amplia: [0024](0024-scope-extension-native-select-input-adornments-file-input.md)

## Contexto

O [ADR 0024](0024-scope-extension-native-select-input-adornments-file-input.md) deixou arrastar e soltar arquivos fora do `FileInput` e pediu um novo ADR se isso virasse necessidade. A Capivara Cósmica usa áreas de soltar em bloco (issue #86, parte da #74): na importação de planilha, um bloco tracejado com ícone, texto e a dica dos formatos aceitos, em coluna.

O `FileInput` já estica o `<input type="file">` nativo, invisível, por cima do gatilho. O navegador aceita arquivos soltos num input de arquivo e dispara o mesmo `change` do seletor do sistema.

## Decisão

1. **`variant="dropzone"`**: o gatilho vira um bloco na largura toda, com borda tracejada e o ícone (`startIcon`), o texto (`children`) e uma dica (`hint`) em coluna. O nome do arquivo e o botão de limpar ficam numa linha embaixo.
2. **Soltar é do navegador.** O mesmo input nativo cobre o bloco inteiro, então soltar arquivos nele equivale a escolhê-los no seletor: mesmo evento, mesma validação do `Field`, mesmo envio por `name`. O componente só acompanha o arrastar (`dragenter`, `dragleave`, `drop`) para marcar o bloco com `data-dragging` (borda contínua na cor do foco). Não há lógica própria de soltar: o filtro por `accept` e o limite de um arquivo sem `multiple` seguem o navegador.
3. Teclado, foco, leitor de tela e `id` continuam os do input nativo: Tab chega ao input, Enter e Espaço abrem o seletor, o anel aparece no bloco, a dica entra na descrição e um link do `ErrorSummary` move o foco para o input pelo `id`.
4. O visual vem de tokens de componente ([ADR 0025](0025-component-tokens.md)), `--mz-file-input-dropzone-*`: raio, espessura e cor da borda, fundo, sombra, altura mínima, tamanho e peso do texto e tamanho do ícone. Os que apontam para um token semântico (raio, borda, fundo, texto) são opcionais ([ADR 0032](0032-optional-component-tokens.md)), lidos com o valor de hoje como reserva; a sombra, a altura mínima e o ícone, com valores neutros, são declarados. `size` não vale para a área de soltar.

## Consequências

- Prévia de imagem, lista de arquivos com progresso de envio e validação própria do que foi solto continuam fora do `FileInput`.
- As variantes do `Button` e o comportamento padrão não mudam.
- Duas áreas de soltar com medidas diferentes na mesma tela pedem os tokens redefinidos num elemento em volta de uma delas.

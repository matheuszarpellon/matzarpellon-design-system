---
"@matzarpellon/ui": patch
---

Correção: `Input`, `NativeSelect`, `Select.Trigger` e `Combobox.Input` sem a prop `size` ficavam sem altura (o `<Input />` saía com uns 23px a 26px), porque o tamanho padrão `md` não chegava às classes de altura e de texto compartilhadas dos controles. Agora, sem `size`, eles têm o tamanho `md`, como diz a documentação: 40px de altura, o texto e o espaçamento do `md`. Quem usava esses controles sem `size` vê o campo mudar de altura e de texto: essa é a correção esperada, e o visual passa a ser o mesmo do `size="md"`. O `Textarea`, o `Checkbox`, o `Radio` e o `Switch` não mudam.

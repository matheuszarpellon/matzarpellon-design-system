# 0029. Cores de destaque da marca: `accent`, `accent-2` e `accent-3`

- Status: Aceito
- Data: 2026-12-27
- Amplia: [0003](0003-design-tokens.md)

## Contexto

As cores semânticas (`primary`, `danger`, `success`, `warning`, `info`) dizem a intenção de uso: a ação principal e os quatro estados de feedback. Uma marca com várias cores de destaque não cabe nelas. A Capivara Cósmica (issue #60, parte da #53) tem três cores de botão de ação além da primária, cada uma com texto escuro (limão, laranja e amarelo), selos em limão e em roxo, e filtros em que o item escolhido fica com o fundo na cor do texto. Com as variantes atuais, só uma dessas cores pode ser a `primary`; as outras ficariam em `className` em cada uso, que é o que um tema deveria evitar.

Usar `warning` ou `info` para uma cor de marca não serve: esses tokens também pintam `Alert`, `Toast` e `Progress`, e um botão "Pedir" amarelo não é um aviso.

Foram consideradas duas saídas:

1. **Cores semânticas novas, em número fixo**, com a mesma forma das cores de estado (`default`, `hover`, `fg`, `subtle`, `text`).
2. **Tons nomeados pelo tema**, em número livre, validados pelo teste de contraste. Os componentes não conhecem nomes que o tema inventa: as classes do Tailwind precisam existir no código compilado, e o tipo da prop não teria como listar os nomes. Exigiria classes montadas em tempo de execução ou CSS fora do Tailwind, e perderia a checagem de tipos e o teste de contraste no build do sistema.

## Decisão

1. **O tema declara até três cores de destaque, nos tokens semânticos `color.accent`, `color.accent-2` e `color.accent-3`.** Cada uma tem as cinco folhas das cores de estado:
   - `default` e `hover`: preenchimento (botão preenchido, selo sólido);
   - `fg`: texto sobre `default` e `hover`;
   - `subtle`: preenchimento suave (selo suave, item pressionado do `ToggleGroup`);
   - `text`: texto e contorno na cor de destaque, sobre as superfícies e sobre `subtle`.
2. Três, e não duas, porque é o que o primeiro tema real usa (limão, laranja e amarelo além da primária). Um tema que precisa de menos simplesmente não usa as que sobram. Uma quarta só entra com outro ADR, a pedido de um tema real.
3. **Os pares valem o mesmo que os das cores de estado**: `fg` sobre `default` e `hover`, `text` sobre `subtle` e sobre as superfícies, e `fg.default` sobre `subtle` passam WCAG AA nos dois modos. O teste `packages/tokens/test/contrast.test.ts` verifica os valores padrão; o tema que troca as cores é responsável pelos seus. Texto escuro sobre uma cor clara (o limão da Capivara) é só um valor de `fg`, sem regra especial.
4. **O tema padrão traz violeta, verde-azulado e rosa** (primitivos `violet`, `teal` e `pink`), com valor claro e escuro, só para que as variantes funcionem e passem no contraste sem tema.
5. **Onde aparecem:**
   - `Button`, `IconButton` e `Link` com `variant="button"`: variantes `accent`, `accent-2` e `accent-3`, preenchidas como a `primary`.
   - `Badge`: tons `accent`, `accent-2` e `accent-3`, sólido e suave. O `Badge` ganha também o tom `primary`, que já existia no `Progress`, para o selo na cor primária do tema.
   - `ToggleGroup`: prop `tone` no `Root` (`primary`, `accent`, `accent-2`, `accent-3` ou `inverse`) que escolhe a cor do item pressionado. `inverse` é o estilo "escolhido = fundo na cor do texto e texto claro" (`bg-inverse` com `fg-inverse`), que já tinha um par testado. Sem a prop, nada muda: `outline`, `ghost` e `chip` usam `primary` e `segmented` mantém a superfície elevada.
6. As cores de destaque não ganham `fill-*` nem entram no `Alert`, `Toast` ou `Progress`: são cores de marca, não estados. Se um gráfico precisar delas, isso é decidido à parte.

## Consequências

- Um tema de marca com várias cores passa a funcionar só com tokens: `--mz-color-accent-*`, `--mz-color-accent-2-*` e `--mz-color-accent-3-*` nos seletores de cada modo, como as demais cores semânticas.
- As utilities do Tailwind seguem o padrão das outras cores: `bg-accent`, `text-accent-fg`, `bg-accent-2-subtle`, `text-accent-3-text`.
- A cor continua não bastando para dar sentido: o texto do botão ou do selo precisa dizer o que ele é.
- O `primary` continua sendo a ação principal. As cores de destaque não têm hierarquia entre si; a ordem (`accent`, `accent-2`, `accent-3`) é só o nome.

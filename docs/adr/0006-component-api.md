# 0006. Convenções de API dos componentes

- Status: Aceito
- Data: 2026-12-26

## Decisão

- **Variantes** são props tipadas, construídas com **`tailwind-variants`** (que já integra o `tailwind-merge`). Componentes com várias partes usam os **slots** dele.

  ```tsx
  <Button variant="primary" size="sm">Save</Button>
  ```

- **`className`** é aceito em todo componente, para ajustes pontuais. Em caso de conflito, o `tailwind-merge` faz a classe do projeto prevalecer.
- **Componentes complexos são compostos** (partes com namespace), espelhando a Base UI:

  ```tsx
  <Dialog.Root>
    <Dialog.Trigger render={<Button>Open</Button>} />
    <Dialog.Content>…</Dialog.Content>
  </Dialog.Root>
  ```

- **Componentes simples usam props planas** (`<Button loading>`, `<Badge tone="success">`).
- **Polimorfismo** usa a **prop `render`**, nunca `as` nem `asChild`. A `render` troca o elemento, mas **mantém a semântica do componente**: um `Button` com `render={<a />}` continua sendo anunciado como botão (`role="button"`). Por isso, navegação nunca usa `Button`. Um link com cara de botão será resolvido no componente `Link`:

  ```tsx
  <Dialog.Trigger render={<Button>Open</Button>} />
  ```

  > Correção (2026-12-26): a versão original deste ADR trazia `<Button render={<NextLink href="/x" />}>` como exemplo. O primeiro teste do scaffold mostrou que a Base UI mantém `role="button"` nesse caso, o que seria um problema de acessibilidade num link.

- Todo texto visível ou lido por leitor de tela tem um padrão em inglês e pode ser sobrescrito por prop ([0011](0011-language-policy.md)).
- Componentes repassam a `ref` e espalham as props nativas restantes no elemento raiz.

## Consequências

- Um modelo mental único e consistente com a Base UI.
- A definição de variantes é o único lugar onde mora o estilo de um componente, e ela só usa utilities de tokens semânticos ([0003](0003-design-tokens.md)).

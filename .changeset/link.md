---
"@matzarpellon/ui": minor
---

Adiciona o `Link`, para navegação. Em todas as variantes ele é anunciado como link (para ações, use o `Button`).

- Variantes `inline` (dentro do texto corrido, sublinhado, para não depender só da cor), `standalone` (sozinho, sublinhado no hover) e `button`, com a cara do `Button`. Na variante `button`, as props `buttonVariant` e `size` aceitam os mesmos valores do `Button`.
- `render` troca o `<a>` pelo link de um framework (por exemplo, `<Link render={<NextLink href="/docs" />}>`), mantendo o papel de link, o estilo e o `href`.
- `external` abre o link em nova aba (`target="_blank"` com `rel="noopener noreferrer"`, que se mantém mesmo quando o projeto passa outro `rel`), mostra o ícone `ExternalLink` do `lucide-react` e anuncia `"(opens in a new tab)"` para o leitor de tela. Esse texto pode ser trocado pela prop `externalLabel`.
- Foco visível com o anel de foco do sistema, acionado com Enter.

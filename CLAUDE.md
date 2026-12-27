# MatZarpellon Design System

Design system React genérico e tematizável, para os projetos futuros do autor. O nome da marca se escreve **MatZarpellon** (com Z maiúsculo). Os identificadores técnicos ficam em minúsculas (`@matzarpellon/*`, `matzarpellon-design-system`, `--mz-`).

As decisões estão em [docs/adr/](docs/adr/README.md) e o vocabulário em [GLOSSARY.md](GLOSSARY.md). Leia o ADR relevante antes de qualquer mudança estrutural. Não reabra uma decisão sem escrever um ADR que substitua o anterior.

## Regras inegociáveis

- **Nenhum `git push`, de nenhum tipo (branch, force, tags, push que cria PR), sem aprovação explícita do autor, a cada vez.** A aprovação de um push não vale para o próximo.
- **Nunca manipule tokens do npm ou do GitHub.** O autor cria esses tokens e os cadastra como secrets no GitHub.
- **Idioma** ([ADR 0011](docs/adr/0011-language-policy.md)):
  - **Inglês no código**: identificadores, props, tokens, comentários, JSDoc e textos padrão dos componentes. Todo texto visível ou lido por leitor de tela precisa poder ser sobrescrito por prop.
  - **Português na documentação**: ADRs, glossário, este arquivo, README, páginas de docs do Storybook, changesets, changelog e descrições de PR.
  - **Commits**: Conventional Commits com tipo e escopo em inglês e descrição em português, por exemplo `feat(button): adiciona estado de carregamento`.
- **Componentes só consomem tokens semânticos (ou de componente), nunca tokens primitivos nem valores brutos.** Nada de cor em hex nem `px` arbitrário no estilo de um componente.
- Toda CSS custom property começa com `--mz-`.
- Os tokens são escritos em **JSON DTCG** em `packages/tokens` e compilados com o Style Dictionary. Nunca edite à mão o CSS gerado.
- Todo token semântico de cor tem valor **claro e escuro**.

## Stack

- React 19+, TypeScript em modo strict, Tailwind CSS 4+, só navegadores modernos.
- Componentes interativos são construídos sobre a **Base UI** (`@base-ui/react`). Os simples são HTML puro.
- Variantes com **`tailwind-variants`** (slots para componentes com várias partes). Todos aceitam `className`.
- Componentes complexos são **compostos** (`Dialog.Root` / `Dialog.Trigger` …). Os simples usam props planas.
- Polimorfismo pela **prop `render`**, nunca `as` nem `asChild`.
- Ícones: `lucide-react`, como dependência do `@matzarpellon/ui` ([ADR 0018](docs/adr/0018-lucide-dependency.md)). Os componentes aceitam qualquer ícone.
- Animação: só CSS, com tokens de motion, sempre respeitando `prefers-reduced-motion`. Nenhuma biblioteca de animação.
- Componentes interativos declaram `"use client"`.

## Estrutura

```
packages/tokens  → @matzarpellon/tokens (JSON DTCG + Style Dictionary)
packages/ui      → @matzarpellon/ui (componentes React, inclui styles.css)
apps/docs        → Storybook
apps/consumer-test → projeto consumidor fictício: compila o styles.css do ui já buildado (teste)
docs/adr         → registros de decisão
```

pnpm workspace. Só ESM, build com `tsdown`.

## Nível de qualidade

- Meta: **WCAG 2.2 AA**. Os pares semânticos de texto e superfície precisam passar no contraste nos dois modos.
- Todo componente tem stories no Storybook. Toda story roda como teste no Vitest (browser mode) com axe, e violações de acessibilidade falham o build.
- Componentes interativos têm testes de interação de teclado e foco.
- Toda mudança que afeta quem usa o sistema inclui um **changeset**. As versões ficam em `0.x` até o sistema ser usado num projeto real. A partir da `1.0`, deprecia-se numa minor e remove-se na major seguinte.

## Escopo

Os componentes estão listados no [ADR 0015](docs/adr/0015-v1-scope.md) (v1) e nos ADRs [0019](docs/adr/0019-scope-extension.md), [0020](docs/adr/0020-scope-extension-forms-overlays.md), [0021](docs/adr/0021-carousel.md), [0022](docs/adr/0022-table.md), [0023](docs/adr/0023-combobox.md), [0024](docs/adr/0024-scope-extension-native-select-input-adornments-file-input.md), [0027](docs/adr/0027-scope-extension-app-shell.md), [0030](docs/adr/0030-scope-extension-empty-state-error-summary.md) e [0031](docs/adr/0031-sortable-list.md) (ampliações). Não adicione componentes fora dessas listas sem o acordo do autor.

## Agent skills

### Issue tracker

As issues e os specs ficam no GitHub Issues deste repositório, via `gh`. Veja `docs/agents/issue-tracker.md`.

### Triage labels

Os cinco labels padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Veja `docs/agents/triage-labels.md`.

### Domain docs

Contexto único: `GLOSSARY.md` e `docs/adr/` na raiz. Veja `docs/agents/domain.md`.

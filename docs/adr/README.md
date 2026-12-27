# Registros de Decisão de Arquitetura (ADRs)

Cada ADR registra uma decisão estrutural do design system MatZarpellon: o contexto, a decisão e as consequências. Um ADR aceito não é reescrito. Para mudar uma decisão, escreve-se um novo ADR que substitui o antigo, e o status do antigo é atualizado.

| # | Título | Status |
|---|---|---|
| [0001](0001-purpose-and-scope.md) | Propósito e escopo | Aceito |
| [0002](0002-code-first.md) | O código é a fonte da verdade | Aceito |
| [0003](0003-design-tokens.md) | Design tokens: JSON DTCG, três camadas, prefixo `--mz-` | Aceito, ampliado por 0025, 0028 e 0029 |
| [0004](0004-tech-stack.md) | Stack e matriz de suporte | Aceito |
| [0005](0005-headless-base-ui.md) | Base UI como camada headless | Aceito |
| [0006](0006-component-api.md) | Convenções de API dos componentes | Aceito |
| [0007](0007-distribution.md) | Distribuição como pacotes públicos no npm | Aceito |
| [0008](0008-monorepo.md) | Estrutura do monorepo pnpm | Aceito |
| [0009](0009-versioning.md) | Versionamento e política de depreciação | Aceito |
| [0010](0010-accessibility-and-testing.md) | Meta de acessibilidade e estratégia de testes | Aceito |
| [0011](0011-language-policy.md) | Inglês no código, português na documentação | Aceito |
| [0012](0012-icons.md) | Ícones com lucide-react | Substituído por 0018 |
| [0013](0013-motion.md) | Animações só com CSS | Aceito |
| [0014](0014-typography-and-scale.md) | Tipografia neutra e escala de espaçamento | Aceito, ampliado por 0026 e 0028 |
| [0015](0015-v1-scope.md) | Escopo de componentes da v1 | Aceito, ampliado por 0019, 0020, 0021, 0022, 0023, 0024, 0027, 0030 e 0031 |
| [0016](0016-repository-ci-docs.md) | Repositório, CI e documentação publicada | Aceito |
| [0017](0017-overlay-pattern.md) | Padrão de overlay: camada, animação e posicionamento | Aceito |
| [0018](0018-lucide-dependency.md) | lucide-react como dependência do ui | Aceito |
| [0019](0019-scope-extension.md) | Ampliação do escopo: navegação, exibição e Popover | Aceito, ampliado por 0020 |
| [0020](0020-scope-extension-forms-overlays.md) | Ampliação do escopo: AlertDialog, Drawer, ToggleGroup, Fieldset e CheckboxGroup | Aceito |
| [0021](0021-carousel.md) | Carousel | Aceito |
| [0022](0022-table.md) | Table | Aceito |
| [0023](0023-combobox.md) | Combobox | Aceito |
| [0024](0024-scope-extension-native-select-input-adornments-file-input.md) | NativeSelect, largura automática do Input e FileInput | Aceito |
| [0025](0025-component-tokens.md) | Tokens de componente: quando existem e como os temas os usam | Aceito |
| [0026](0026-typography-2xs.md) | Tamanho `2xs` na escala tipográfica | Aceito |
| [0027](0027-scope-extension-app-shell.md) | Ampliação do escopo: navegação de app, barra de ações, seletor de mês e Progress empilhado | Aceito |
| [0028](0028-theme-shape-tokens.md) | Tokens de forma do tema: borda, anel de foco, fonte de título, pesos e raios | Aceito |
| [0029](0029-accent-colors.md) | Cores de destaque da marca: `accent`, `accent-2` e `accent-3` | Aceito |
| [0030](0030-scope-extension-empty-state-error-summary.md) | Ampliação do escopo: EmptyState e ErrorSummary | Aceito |
| [0031](0031-sortable-list.md) | Ampliação do escopo: lista reordenável (SortableList) | Aceito |
| [0032](0032-optional-component-tokens.md) | Tokens de componente opcionais, lidos com reserva | Proposto |
| [0032](0032-file-input-dropzone.md) | FileInput: área de soltar em bloco | Proposto |

## Modelo

```md
# NNNN. Título

- Status: Proposto | Aceito | Substituído por NNNN
- Data: AAAA-MM-DD

## Contexto
## Decisão
## Consequências
```

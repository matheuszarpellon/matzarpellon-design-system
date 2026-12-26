# Documentação de domínio

Como as skills de engenharia devem usar a documentação de domínio deste repositório ao explorar o código.

## Antes de explorar, leia

- **`GLOSSARY.md`** na raiz do repositório.
- **`docs/adr/`**: os ADRs que tocam a área em que você vai trabalhar.

Se algum desses arquivos não existir, **siga em frente sem comentar**. Não aponte a ausência nem sugira criá-los de antemão. A skill `/domain-modeling` (chamada por `/grill-with-docs` e `/improve-codebase-architecture`) os cria quando termos ou decisões forem de fato resolvidos.

## Estrutura

Este repositório é de **contexto único**: um glossário e uma pasta de ADRs na raiz valem para todos os pacotes (`tokens`, `ui`, `docs`).

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-purpose-and-scope.md
│   └── ...
├── packages/
│   ├── tokens/
│   └── ui/
└── apps/
    └── docs/
```

## Use o vocabulário do glossário

Quando o que você produz nomeia um conceito do domínio (título de issue, proposta de refatoração, hipótese, nome de teste), use o termo como definido no `GLOSSARY.md`. Não troque por sinônimos que o glossário evita.

Se o conceito de que você precisa ainda não está no glossário, isso é um sinal: ou você está inventando uma linguagem que o projeto não usa (reconsidere), ou há uma lacuna real (anote para o `/domain-modeling`).

## Aponte conflitos com ADRs

Se o que você produz contradiz um ADR existente, diga isso explicitamente em vez de passar por cima em silêncio:

> _Contradiz o ADR 0005 (Base UI como camada headless), mas vale reabrir porque…_

# 0004. Stack e matriz de suporte

- Status: Aceito
- Data: 2026-12-26

## Contexto

Os projetos do autor usam Next.js 16, React 19, TypeScript e Tailwind CSS 4. Web Components foram considerados por serem independentes de framework, mas trazem atrito com SSR e formulários no React.

## Decisão

- **React 19+**, **TypeScript** (modo strict), **Tailwind CSS 4+**.
- **Só navegadores modernos** (Baseline "widely available"). Sem suporte a navegadores antigos.
- Componentes interativos declaram `"use client"`, para funcionar em projetos com React Server Components.

## Consequências

- Nada de polyfills nem camadas de compatibilidade para versões antigas de React, Tailwind ou navegadores.
- A independência de framework fica no nível dos tokens ([0003](0003-design-tokens.md)), e não dos componentes. Um port para Flutter, se for feito, será uma biblioteca de componentes separada que usa os mesmos tokens.
